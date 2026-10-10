import { useMemo, useRef, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  FileCheck2,
  FileText,
  IdCard,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  Upload,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { getDoctorProfile } from "../../services/doctorProfile";
import {
  getDoctorVerificationDocuments,
  resubmitDoctorVerificationDocument,
  uploadDoctorVerificationDocument,
} from "../../services/doctorVerification";

const DOCUMENT_TYPES = [
  {
    value: "MEDICAL_QUALIFICATION",
    label: "Medical qualification",
    description:
      "Upload your degree, medical qualification or equivalent professional certificate.",
    icon: Stethoscope,
    required: true,
  },
  {
    value: "MEDICAL_REGISTRATION",
    label: "Medical registration",
    description:
      "Upload your medical registration certificate or registration proof.",
    icon: BadgeCheck,
    required: true,
  },
  {
    value: "IDENTITY",
    label: "Identity verification",
    description:
      "Upload an accepted identity document for professional verification.",
    icon: IdCard,
    required: true,
  },
  {
    value: "SUPPORTING",
    label: "Supporting documents",
    description:
      "Upload additional professional or experience-related supporting documents.",
    icon: FileText,
    required: false,
  },
];

const STATUS_CONFIG = {
  PENDING: {
    label: "Under review",
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
    icon: Clock3,
  },

  VERIFIED: {
    label: "Verified",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },

  REJECTED: {
    label: "Rejected",
    className:
      "border-rose-200 bg-rose-50 text-rose-700",
    icon: XCircle,
  },
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

function extractApiError(error) {
  const data = error?.response?.data;

  if (!data) {
    return error?.message || "Something went wrong.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (typeof data.error === "string") {
    return data.error;
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  const firstValue = Object.values(data).find((value) => {
    if (Array.isArray(value)) {
      return value.length > 0;
    }

    return (
      typeof value === "string" &&
      value.trim().length > 0
    );
  });

  if (Array.isArray(firstValue)) {
    return String(firstValue[0]);
  }

  if (typeof firstValue === "string") {
    return firstValue;
  }

  return "Unable to complete the request.";
}

function normalizeDocuments(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.documents)) {
    return data.documents;
  }

  return [];
}

function getStatusConfig(status) {
  return (
    STATUS_CONFIG[status] || {
      label: status || "Unknown",
      className:
        "border-slate-200 bg-slate-100 text-slate-600",
      icon: AlertCircle,
    }
  );
}

function formatDate(value) {
  if (!value) {
    return "Date unavailable";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getLatestDocuments(documents) {
  const map = new Map();

  [...documents]
    .sort(
      (a, b) =>
        new Date(b.submitted_at || 0).getTime() -
        new Date(a.submitted_at || 0).getTime(),
    )
    .forEach((document) => {
      const existing = map.get(document.document_type);

      if (!existing) {
        map.set(
          document.document_type,
          document,
        );
        return;
      }

      if (
        existing.status === "REJECTED" &&
        document.status !== "REJECTED"
      ) {
        map.set(
          document.document_type,
          document,
        );
      }
    });

  return map;
}

function VerificationStatus({ status }) {
  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${config.className}`}
    >
      <Icon size={14} />
      {config.label}
    </span>
  );
}

function DocumentCard({
  config,
  document,
  onUpload,
  onResubmit,
  uploadingType,
  resubmittingId,
}) {
  const fileInputRef = useRef(null);

  const isUploading =
    uploadingType === config.value;

  const isResubmitting =
    resubmittingId === document?.id;

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error(
        "Only PDF, JPG and PNG files are allowed.",
      );

      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error(
        "File size must not exceed 10 MB.",
      );

      event.target.value = "";
      return;
    }

    if (document?.status === "REJECTED") {
      onResubmit(document.id, file);
    } else {
      onUpload(config.value, file);
    }

    event.target.value = "";
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <config.icon size={21} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-slate-900">
                    {config.label}
                  </h2>

                  {config.required && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      Required
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {config.description}
                </p>
              </div>

              {document ? (
                <VerificationStatus
                  status={document.status}
                />
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500">
                  Not submitted
                </span>
              )}
            </div>
          </div>
        </div>

        {document && (
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <FileCheck2
                  size={17}
                  className="text-slate-500"
                />

                <div>
                  <p className="text-sm font-medium text-slate-800">
                    {document.file
                      ? document.file
                          .split("/")
                          .pop()
                      : "Submitted document"}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Submitted{" "}
                    {formatDate(
                      document.submitted_at,
                    )}
                  </p>
                </div>
              </div>

              {document.file && (
                <a
                  href={document.file}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-teal-600 hover:text-teal-700"
                >
                  View document
                </a>
              )}
            </div>
          </div>
        )}

        {document?.status === "REJECTED" &&
          document?.rejection_reason && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0 text-rose-600"
                />

                <div>
                  <p className="text-sm font-semibold text-rose-800">
                    Rejection reason
                  </p>

                  <p className="mt-1 text-sm leading-6 text-rose-700">
                    {document.rejection_reason}
                  </p>
                </div>
              </div>
            </div>
          )}

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="hidden"
            onChange={handleFileChange}
            disabled={
              isUploading ||
              isResubmitting ||
              document?.status === "PENDING" ||
              document?.status === "VERIFIED"
            }
          />

          {!document && (
            <button
              type="button"
              onClick={triggerUpload}
              disabled={isUploading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploading ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <Upload size={16} />
              )}

              {isUploading
                ? "Uploading..."
                : "Upload document"}
            </button>
          )}

          {document?.status === "PENDING" && (
            <div className="flex items-center gap-2 text-sm text-amber-700">
              <Clock3 size={16} />
              Your document is waiting for admin review.
            </div>
          )}

          {document?.status === "VERIFIED" && (
            <div className="flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle2 size={16} />
              This document has been verified.
            </div>
          )}

          {document?.status === "REJECTED" && (
            <button
              type="button"
              onClick={triggerUpload}
              disabled={isResubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isResubmitting ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <Upload size={16} />
              )}

              {isResubmitting
                ? "Resubmitting..."
                : "Upload replacement"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function DoctorVerification() {
  const queryClient = useQueryClient();

  const [uploadingType, setUploadingType] =
    useState(null);

  const [resubmittingId, setResubmittingId] =
    useState(null);

  const profileQuery = useQuery({
    queryKey: ["doctor-profile"],
    queryFn: getDoctorProfile,
  });

  const documentsQuery = useQuery({
    queryKey: ["doctor-verification-documents"],
    queryFn: getDoctorVerificationDocuments,
  });

  const uploadMutation = useMutation({
    mutationFn: uploadDoctorVerificationDocument,

    onMutate: ({ documentType }) => {
      setUploadingType(documentType);
    },

    onSuccess: () => {
      toast.success(
        "Document uploaded successfully.",
      );

      queryClient.invalidateQueries({
        queryKey: ["doctor-verification-documents"],
      });

      queryClient.invalidateQueries({
        queryKey: ["doctor-profile"],
      });
    },

    onError: (error) => {
      toast.error(extractApiError(error));
    },

    onSettled: () => {
      setUploadingType(null);
    },
  });

  const resubmitMutation = useMutation({
    mutationFn: resubmitDoctorVerificationDocument,

    onMutate: ({ documentId }) => {
      setResubmittingId(documentId);
    },

    onSuccess: () => {
      toast.success(
        "Replacement document submitted for review.",
      );

      queryClient.invalidateQueries({
        queryKey: ["doctor-verification-documents"],
      });

      queryClient.invalidateQueries({
        queryKey: ["doctor-profile"],
      });
    },

    onError: (error) => {
      toast.error(extractApiError(error));
    },

    onSettled: () => {
      setResubmittingId(null);
    },
  });

  const documents = useMemo(
    () =>
      normalizeDocuments(
        documentsQuery.data,
      ),
    [documentsQuery.data],
  );

  const latestDocuments = useMemo(
    () => getLatestDocuments(documents),
    [documents],
  );

  const requiredDocuments = DOCUMENT_TYPES.filter(
    (item) => item.required,
  );

  const verifiedRequiredCount =
    requiredDocuments.filter(
      (item) =>
        latestDocuments.get(item.value)?.status ===
        "VERIFIED",
    ).length;

  const rejectedRequiredCount =
    requiredDocuments.filter(
      (item) =>
        latestDocuments.get(item.value)?.status ===
        "REJECTED",
    ).length;

  const pendingRequiredCount =
    requiredDocuments.filter(
      (item) =>
        latestDocuments.get(item.value)?.status ===
        "PENDING",
    ).length;

  const allRequiredVerified =
    verifiedRequiredCount === requiredDocuments.length;

  const overallStatus =
    profileQuery.data?.verification_status ||
    (allRequiredVerified
      ? "VERIFIED"
      : rejectedRequiredCount > 0
        ? "REJECTED"
        : "PENDING");

  const isLoading =
    profileQuery.isLoading ||
    documentsQuery.isLoading;

  const isError =
    profileQuery.isError ||
    documentsQuery.isError;

  const error =
    profileQuery.error ||
    documentsQuery.error;

  const handleUpload = (
    documentType,
    file,
  ) => {
    uploadMutation.mutate({
      documentType,
      file,
    });
  };

  const handleResubmit = (
    documentId,
    file,
  ) => {
    resubmitMutation.mutate({
      documentId,
      file,
    });
  };

  const refresh = () => {
    profileQuery.refetch();
    documentsQuery.refetch();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-105 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Loader2
            size={18}
            className="animate-spin"
          />
          Loading verification documents...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <div className="flex items-start gap-3">
          <XCircle
            size={20}
            className="mt-0.5 shrink-0 text-rose-600"
          />

          <div>
            <h1 className="text-lg font-semibold text-rose-900">
              Unable to load verification data
            </h1>

            <p className="mt-2 text-sm text-rose-700">
              {extractApiError(error)}
            </p>

            <button
              type="button"
              onClick={refresh}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-200 transition hover:bg-rose-100"
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-slate-950 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-teal-300">
              <ShieldCheck size={14} />
              Professional verification
            </div>

            <h1 className="mt-4 text-2xl font-semibold sm:text-3xl">
              Verify your professional account
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              Submit the required professional documents.
              An administrator will review them before your
              doctor account is verified.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:min-w-64">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Overall status
            </p>

            <div className="mt-3">
              <VerificationStatus
                status={overallStatus}
              />
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-500">
              {verifiedRequiredCount} of{" "}
              {requiredDocuments.length} required documents
              verified.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Verified"
          value={verifiedRequiredCount}
          icon={CheckCircle2}
          className="text-emerald-600 bg-emerald-50"
        />

        <SummaryCard
          label="Under review"
          value={pendingRequiredCount}
          icon={Clock3}
          className="text-amber-600 bg-amber-50"
        />

        <SummaryCard
          label="Rejected"
          value={rejectedRequiredCount}
          icon={XCircle}
          className="text-rose-600 bg-rose-50"
        />
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Verification documents
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            PDF, JPG and PNG files up to 10 MB are accepted.
          </p>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          {DOCUMENT_TYPES.map((config) => (
            <DocumentCard
              key={config.value}
              config={config}
              document={latestDocuments.get(
                config.value,
              )}
              onUpload={handleUpload}
              onResubmit={handleResubmit}
              uploadingType={uploadingType}
              resubmittingId={resubmittingId}
            />
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-start gap-3">
          <AlertCircle
            size={20}
            className="mt-0.5 shrink-0 text-amber-600"
          />

          <div>
            <h2 className="text-sm font-semibold text-amber-900">
              Verification review
            </h2>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              Uploaded documents are reviewed by an
              administrator. A rejected document can be
              replaced with a new submission. Your overall
              verification status is updated from the review
              results.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
  className,
}) {
  const Icon = icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${className}`}
        >
          <Icon size={19} />
        </div>
      </div>
    </div>
  );
}