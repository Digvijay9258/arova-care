import { useMemo, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  AlertCircle,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Eye,
  FileCheck2,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  getAdminVerificationDocuments,
  reviewDoctorVerificationDocument,
} from "../../services/adminVerification";

const STATUS_OPTIONS = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "VERIFIED", label: "Verified" },
  { value: "REJECTED", label: "Rejected" },
];

const DOCUMENT_LABELS = {
  MEDICAL_QUALIFICATION: "Medical qualification",
  MEDICAL_REGISTRATION: "Medical registration",
  IDENTITY: "Identity verification",
  SUPPORTING: "Supporting document",
};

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

function StatusBadge({ status }) {
  const normalized = String(status || "").toUpperCase();

  const config = {
    PENDING: {
      label: "Pending",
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
  }[normalized] || {
    label: status || "Unknown",
    className:
      "border-slate-200 bg-slate-100 text-slate-600",
    icon: AlertCircle,
  };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      <Icon size={13} />
      {config.label}
    </span>
  );
}

function SummaryCard({ label, value, icon, className }) {
  const Icon = icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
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

function DocumentRow({
  document,
  onReview,
  processingId,
}) {
  const isProcessing =
    processingId === document?.id;

  const documentType =
    document?.document_type_display ||
    DOCUMENT_LABELS[document?.document_type] ||
    document?.document_type ||
    "Document";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <FileText size={19} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                {documentType}
              </h2>

              <StatusBadge
                status={document?.status}
              />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <UserRound size={13} />
                {document?.doctor_name ||
                  `Doctor #${document?.doctor ?? "—"}`}
              </span>

              {document?.doctor_email && (
                <span>{document.doctor_email}</span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={13} />
                Submitted{" "}
                {formatDate(
                  document?.submitted_at,
                )}
              </span>

              {document?.reviewed_at && (
                <span>
                  Reviewed{" "}
                  {formatDate(
                    document.reviewed_at,
                  )}
                </span>
              )}
            </div>

            {document?.rejection_reason && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3">
                <p className="text-xs font-semibold text-rose-800">
                  Rejection reason
                </p>

                <p className="mt-1 text-sm leading-5 text-rose-700">
                  {document.rejection_reason}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 xl:justify-end">
          {document?.file && (
            <a
              href={document.file}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Eye size={16} />
              View document
            </a>
          )}

          {document?.status === "PENDING" && (
            <>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() =>
                  onReview(
                    document.id,
                    "VERIFIED",
                  )
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isProcessing ? (
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <CheckCircle2 size={16} />
                )}
                Verify
              </button>

              <button
                type="button"
                disabled={isProcessing}
                onClick={() =>
                  onReview(
                    document.id,
                    "REJECTED",
                  )
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <XCircle size={16} />
                Reject
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function RejectModal({
  open,
  document,
  reason,
  setReason,
  onClose,
  onConfirm,
  isPending,
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <div className="border-b border-slate-100 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Reject document
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Provide a clear reason so the doctor knows
                what needs to be corrected.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <XCircle size={18} />
            </button>
          </div>
        </div>

        <div className="p-5">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Document
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-900">
              {document?.document_type_display ||
                DOCUMENT_LABELS[
                  document?.document_type
                ] ||
                "Verification document"}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {document?.doctor_name || "Doctor"}
            </p>
          </div>

          <div className="mt-5">
            <label
              htmlFor="rejection-reason"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Rejection reason
            </label>

            <textarea
              id="rejection-reason"
              value={reason}
              onChange={(event) =>
                setReason(event.target.value)
              }
              rows={5}
              placeholder="Explain why this document cannot be verified..."
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
            />
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={
                isPending ||
                !reason.trim()
              }
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending && (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              )}

              Reject document
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDoctorVerification() {
  const queryClient = useQueryClient();

  const [status, setStatus] = useState("PENDING");
  const [search, setSearch] = useState("");

  const [processingId, setProcessingId] =
    useState(null);

  const [rejectingDocument, setRejectingDocument] =
    useState(null);

  const [rejectionReason, setRejectionReason] =
    useState("");

  const queryParams = useMemo(
    () => ({
      status,
      search,
    }),
    [status, search],
  );

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: [
      "admin-verification-documents",
      queryParams,
    ],
    queryFn: () =>
      getAdminVerificationDocuments(
        queryParams,
      ),
  });

  const reviewMutation = useMutation({
    mutationFn: reviewDoctorVerificationDocument,

    onMutate: ({ documentId }) => {
      setProcessingId(documentId);
    },

    onSuccess: (_, variables) => {
      if (variables.status === "VERIFIED") {
        toast.success(
          "Document verified successfully.",
        );
      } else {
        toast.success(
          "Document rejected successfully.",
        );
      }

      queryClient.invalidateQueries({
        queryKey: [
          "admin-verification-documents",
        ],
      });
    },

    onError: (requestError) => {
      toast.error(
        extractApiError(requestError),
      );
    },

    onSettled: () => {
      setProcessingId(null);
    },
  });

  const documents = useMemo(
    () => normalizeDocuments(data),
    [data],
  );

  const summary = useMemo(() => {
    return {
      total: documents.length,

      pending: documents.filter(
        (item) => item.status === "PENDING",
      ).length,

      verified: documents.filter(
        (item) => item.status === "VERIFIED",
      ).length,

      rejected: documents.filter(
        (item) => item.status === "REJECTED",
      ).length,
    };
  }, [documents]);

  const handleVerify = (documentId) => {
    reviewMutation.mutate({
      documentId,
      status: "VERIFIED",
      rejectionReason: "",
    });
  };

  const openRejectModal = (documentId) => {
    const document = documents.find(
      (item) => item.id === documentId,
    );

    setRejectingDocument(document || null);
    setRejectionReason("");
  };

  const closeRejectModal = () => {
    if (reviewMutation.isPending) {
      return;
    }

    setRejectingDocument(null);
    setRejectionReason("");
  };

  const confirmReject = () => {
    if (!rejectingDocument) {
      return;
    }

    const reason = rejectionReason.trim();

    if (!reason) {
      toast.error(
        "Rejection reason is required.",
      );
      return;
    }

    reviewMutation.mutate({
      documentId: rejectingDocument.id,
      status: "REJECTED",
      rejectionReason: reason,
    });

    setRejectingDocument(null);
    setRejectionReason("");
  };

  if (isLoading) {
    return (
      <div className="flex min-h-105 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Loader2
            size={18}
            className="animate-spin"
          />
          Loading verification queue...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <div className="flex items-start gap-3">
          <AlertCircle
            size={20}
            className="mt-0.5 shrink-0 text-rose-600"
          />

          <div>
            <h1 className="text-lg font-semibold text-rose-900">
              Unable to load verification queue
            </h1>

            <p className="mt-2 text-sm text-rose-700">
              {extractApiError(error)}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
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
    <>
      <div className="space-y-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-slate-900">
                Doctor Verification
              </h1>

              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                Admin review
              </span>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Review professional documents submitted by doctors.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={
                isFetching
                  ? "animate-spin"
                  : ""
              }
            />
            Refresh
          </button>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Showing"
            value={summary.total}
            icon={FileText}
            className="bg-slate-100 text-slate-600"
          />

          <SummaryCard
            label="Pending"
            value={summary.pending}
            icon={Clock3}
            className="bg-amber-50 text-amber-600"
          />

          <SummaryCard
            label="Verified"
            value={summary.verified}
            icon={CheckCircle2}
            className="bg-emerald-50 text-emerald-600"
          />

          <SummaryCard
            label="Rejected"
            value={summary.rejected}
            icon={XCircle}
            className="bg-rose-50 text-rose-600"
          />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search doctor name or email..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((option) => {
                const active =
                  status === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      setStatus(option.value)
                    }
                    className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {documents.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <ShieldCheck size={21} />
            </div>

            <h2 className="mt-4 text-base font-semibold text-slate-900">
              No verification documents found
            </h2>

            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
              There are currently no documents matching
              the selected filter.
            </p>
          </section>
        ) : (
          <section className="space-y-4">
            {documents.map((document) => (
              <DocumentRow
                key={document.id}
                document={document}
                onReview={(documentId, action) => {
                  if (action === "VERIFIED") {
                    handleVerify(documentId);
                  } else {
                    openRejectModal(documentId);
                  }
                }}
                processingId={processingId}
              />
            ))}
          </section>
        )}
      </div>

      <RejectModal
        open={Boolean(rejectingDocument)}
        document={rejectingDocument}
        reason={rejectionReason}
        setReason={setRejectionReason}
        onClose={closeRejectModal}
        onConfirm={confirmReject}
        isPending={reviewMutation.isPending}
      />
    </>
  );
}