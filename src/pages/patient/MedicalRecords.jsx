import {
  createElement,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link } from "react-router-dom";

import {
  Activity,
  CalendarDays,
  ChevronDown,
  Download,
  File,
  FileImage,
  FileText,
  Filter,
  FolderOpen,
  HeartPulse,
  Loader2,
  Search,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import {
  createMedicalRecord,
  deleteMedicalRecord,
  getMedicalRecords,
} from "../../services/medicalRecords";

const RECORD_TYPES = [
  {
    value: "PRESCRIPTION",
    label: "Prescription",
  },
  {
    value: "LAB_REPORT",
    label: "Lab report",
  },
  {
    value: "BLOOD_REPORT",
    label: "Blood report",
  },
  {
    value: "XRAY",
    label: "X-ray",
  },
  {
    value: "MRI",
    label: "MRI",
  },
  {
    value: "CT_SCAN",
    label: "CT scan",
  },
  {
    value: "DISCHARGE_SUMMARY",
    label: "Discharge summary",
  },
  {
    value: "MEDICAL_HISTORY",
    label: "Medical history",
  },
  {
    value: "OTHER",
    label: "Other",
  },
];

const SCAN_TYPES = ["XRAY", "MRI", "CT_SCAN"];

function PatientMedicalRecords() {
  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [recordType, setRecordType] = useState("ALL");
  const [showUploadPanel, setShowUploadPanel] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadRecords = async () => {
    setIsLoading(true);
    setLoadError("");

    try {
      const data = await getMedicalRecords();

      setRecords(Array.isArray(data) ? data : []);
    } catch (error) {
      setLoadError(
        getApiErrorMessage(
          error,
          "Unable to load your medical records.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const filteredRecords = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return records.filter((record) => {
      const title = record.title ?? "";
      const description = record.description ?? "";

      const matchesSearch =
        !normalizedSearch ||
        title.toLowerCase().includes(normalizedSearch) ||
        description.toLowerCase().includes(normalizedSearch);

      const matchesType =
        recordType === "ALL" ||
        record.record_type === recordType;

      return matchesSearch && matchesType;
    });
  }, [records, searchTerm, recordType]);

  const summary = useMemo(() => {
    const labReports = records.filter(
      (record) =>
        record.record_type === "LAB_REPORT" ||
        record.record_type === "BLOOD_REPORT",
    ).length;

    const prescriptions = records.filter(
      (record) => record.record_type === "PRESCRIPTION",
    ).length;

    const scans = records.filter((record) =>
      SCAN_TYPES.includes(record.record_type),
    ).length;

    return {
      total: records.length,
      labReports,
      prescriptions,
      scans,
    };
  }, [records]);

  const handleUploadSuccess = (createdRecord) => {
    setRecords((current) => [createdRecord, ...current]);
    setShowUploadPanel(false);
  };

  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Delete "${record.title}"? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteMedicalRecord(record.id);

      setRecords((current) =>
        current.filter(
          (item) => item.id !== record.id,
        ),
      );
    } catch (error) {
      window.alert(
        getApiErrorMessage(
          error,
          "Unable to delete this medical record.",
        ),
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}
      <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-teal-600">
            Patient portal
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Medical records
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Securely manage your prescriptions, laboratory reports,
            scans, discharge summaries, and other healthcare documents.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowUploadPanel(true)}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
        >
          <Upload size={17} />
          Add medical record
        </button>
      </section>

      {/* Overview */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={FileText}
          label="Total records"
          value={summary.total}
          description="Healthcare documents"
        />

        <SummaryCard
          icon={Activity}
          label="Lab reports"
          value={summary.labReports}
          description="Laboratory results"
        />

        <SummaryCard
          icon={HeartPulse}
          label="Prescriptions"
          value={summary.prescriptions}
          description="Prescription records"
        />

        <SummaryCard
          icon={FileImage}
          label="Medical scans"
          value={summary.scans}
          description="Imaging records"
        />
      </section>

      {/* Security information */}
      <section className="overflow-hidden rounded-2xl border border-teal-100 bg-teal-50">
        <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-teal-600 shadow-sm">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-950">
                Your medical records are private
              </h2>

              <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
                Your healthcare documents are stored as part of your
                secure patient account. Access to records is controlled
                through ArovaCare's healthcare access system.
              </p>
            </div>
          </div>

          <Link
            to="/patient/settings"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-teal-200 bg-white px-4 py-2.5 text-sm font-semibold text-teal-700 transition hover:bg-teal-100"
          >
            Security settings
            <ShieldCheck size={15} />
          </Link>
        </div>
      </section>

      {/* Records section */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        {/* Toolbar */}
        <div className="border-b border-slate-100 px-6 py-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="font-semibold text-slate-950">
                My medical records
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View and manage your healthcare documents.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">
              {/* Search */}
              <div className="relative sm:min-w-72">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) =>
                    setSearchTerm(event.target.value)
                  }
                  placeholder="Search medical records"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
                />
              </div>

              {/* Type filter */}
              <div className="relative">
                <select
                  value={recordType}
                  onChange={(event) =>
                    setRecordType(event.target.value)
                  }
                  className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 pr-10 text-sm font-medium text-slate-600 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 sm:w-52"
                >
                  <option value="ALL">
                    All records
                  </option>

                  {RECORD_TYPES.map((type) => (
                    <option
                      key={type.value}
                      value={type.value}
                    >
                      {type.label}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>
          </div>

          {/* Quick filters */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <FilterChip
              icon={Filter}
              label="All records"
              active={recordType === "ALL"}
              onClick={() => setRecordType("ALL")}
            />

            <FilterChip
              label="Prescriptions"
              active={recordType === "PRESCRIPTION"}
              onClick={() =>
                setRecordType("PRESCRIPTION")
              }
            />

            <FilterChip
              label="Lab reports"
              active={
                recordType === "LAB_REPORT" ||
                recordType === "BLOOD_REPORT"
              }
              onClick={() =>
                setRecordType("LAB_REPORT")
              }
            />

            <FilterChip
              label="Medical scans"
              active={SCAN_TYPES.includes(recordType)}
              onClick={() => setRecordType("XRAY")}
            />
          </div>
        </div>

        {/* Records */}
        <div className="p-6">
          {isLoading ? (
            <MedicalRecordsLoading />
          ) : loadError ? (
            <MedicalRecordsError
              message={loadError}
              onRetry={loadRecords}
            />
          ) : filteredRecords.length === 0 ? (
            <EmptyMedicalRecords
              searchTerm={searchTerm}
              recordType={recordType}
              onAddRecord={() =>
                setShowUploadPanel(true)
              }
              onClearFilters={() => {
                setSearchTerm("");
                setRecordType("ALL");
              }}
            />
          ) : (
            <div className="space-y-3">
              {filteredRecords.map((record) => (
                <MedicalRecordRow
                  key={record.id}
                  record={record}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Helpful information */}
      <section className="grid gap-6 lg:grid-cols-2">
        <InformationCard
          icon={Upload}
          title="What can you upload?"
          description="ArovaCare can organize different types of healthcare documents."
        >
          <InformationItem>
            Prescriptions and medication documents
          </InformationItem>

          <InformationItem>
            Laboratory and blood reports
          </InformationItem>

          <InformationItem>
            X-ray, MRI and CT scan reports
          </InformationItem>

          <InformationItem>
            Hospital discharge summaries and medical history
          </InformationItem>
        </InformationCard>

        <InformationCard
          icon={Stethoscope}
          title="Keep your care team informed"
          description="Relevant records can support your consultations when access is appropriately granted."
        >
          <InformationItem>
            Keep important healthcare documents organized
          </InformationItem>

          <InformationItem>
            Use accurate record dates when adding documents
          </InformationItem>

          <InformationItem>
            Review access permissions before sharing records
          </InformationItem>

          <InformationItem>
            Keep sensitive healthcare information inside your secure account
          </InformationItem>
        </InformationCard>
      </section>

      {/* Upload modal */}
      {showUploadPanel && (
        <UploadRecordModal
          onClose={() =>
            setShowUploadPanel(false)
          }
          onSuccess={handleUploadSuccess}
        />
      )}
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  description,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
          {createElement(icon, {
            size: 19,
            strokeWidth: 1.9,
          })}
        </div>

        <span className="text-2xl font-bold tracking-tight text-slate-950">
          {value}
        </span>
      </div>

      <div className="mt-5">
        <p className="text-sm font-semibold text-slate-800">
          {label}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function FilterChip({
  icon,
  label,
  active,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition",
        active
          ? "border-teal-200 bg-teal-50 text-teal-700"
          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900",
      ].join(" ")}
    >
      {icon &&
        createElement(icon, {
          size: 14,
          strokeWidth: 1.9,
        })}

      {label}
    </button>
  );
}

function MedicalRecordRow({
  record,
  onDelete,
}) {
  const fileUrl = record.file || "";
  const hasFile = Boolean(fileUrl);

  return (
    <div className="group flex flex-col gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 hover:shadow-sm sm:flex-row sm:items-center">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
        {getRecordIcon(record.record_type)}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            {record.title}
          </h3>

          <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
            {getRecordTypeLabel(record.record_type)}
          </span>
        </div>

        {record.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
            {record.description}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
          {record.record_date && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays size={13} />
              {formatDate(record.record_date)}
            </span>
          )}

          {hasFile && (
            <span className="inline-flex items-center gap-1">
              <File size={13} />
              Document attached
            </span>
          )}

          {!record.record_date && !hasFile && (
            <span>
              Uploaded {formatDateTime(record.uploaded_at)}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {hasFile && (
          <a
            href={fileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <Download size={14} />
            Open
          </a>
        )}

        <button
          type="button"
          onClick={() => onDelete(record)}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
        >
          <Trash2 size={14} />
          Delete
        </button>
      </div>
    </div>
  );
}

function EmptyMedicalRecords({
  searchTerm,
  recordType,
  onAddRecord,
  onClearFilters,
}) {
  const hasFilters =
    searchTerm.trim().length > 0 ||
    recordType !== "ALL";

  return (
    <div className="flex min-h-96 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
        {hasFilters ? (
          <Search size={25} strokeWidth={1.8} />
        ) : (
          <FolderOpen size={25} strokeWidth={1.8} />
        )}
      </div>

      <h3 className="mt-5 text-base font-semibold text-slate-900">
        {hasFilters
          ? "No matching records"
          : "No medical records yet"}
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        {hasFilters
          ? "No medical records match your current search or filter. Try changing your filters."
          : "Your prescriptions, lab reports, scans, discharge summaries, and other healthcare documents will appear here."}
      </p>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        {hasFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Clear filters
          </button>
        )}

        <button
          type="button"
          onClick={onAddRecord}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          <Upload size={17} />
          Add medical record
        </button>
      </div>
    </div>
  );
}

function MedicalRecordsLoading() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-xl border border-slate-200 p-4"
        >
          <div className="flex gap-4">
            <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-100" />

            <div className="min-w-0 flex-1 space-y-3">
              <div className="h-4 w-2/5 rounded bg-slate-100" />
              <div className="h-3 w-4/5 rounded bg-slate-100" />
              <div className="h-3 w-1/4 rounded bg-slate-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function MedicalRecordsError({
  message,
  onRetry,
}) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-red-100 bg-red-50/50 px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-red-500 shadow-sm">
        <FileText size={21} />
      </div>

      <h3 className="mt-4 text-sm font-semibold text-slate-900">
        Unable to load medical records
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-5 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
      >
        Try again
      </button>
    </div>
  );
}

function InformationCard({
  icon,
  title,
  description,
  children,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
          {createElement(icon, {
            size: 19,
          })}
        </div>

        <div>
          <h2 className="font-semibold text-slate-950">
            {title}
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {children}
      </div>
    </section>
  );
}

function InformationItem({ children }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3">
      <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />

      <p className="text-sm leading-6 text-slate-600">
        {children}
      </p>
    </div>
  );
}

function UploadRecordModal({
  onClose,
  onSuccess,
}) {
  const [title, setTitle] = useState("");
  const [recordType, setRecordType] = useState("");
  const [recordDate, setRecordDate] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!title.trim()) {
      setError("Please enter a record title.");
      return;
    }

    if (!recordType) {
      setError("Please select a record type.");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("record_type", recordType);

      if (recordDate) {
        formData.append("record_date", recordDate);
      }

      if (description.trim()) {
        formData.append(
          "description",
          description.trim(),
        );
      }

      if (file) {
        formData.append("file", file);
      }

      const createdRecord =
        await createMedicalRecord(formData);

      onSuccess(createdRecord);
    } catch (submitError) {
      setError(
        getApiErrorMessage(
          submitError,
          "Unable to add this medical record.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Modal header */}
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">
              Add medical record
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Add a healthcare document to your medical records.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-6"
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
            >
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label
              htmlFor="record-title"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Record title
            </label>

            <input
              id="record-title"
              type="text"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="e.g. Blood test report"
              disabled={isSubmitting}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 disabled:bg-slate-50"
            />
          </div>

          {/* Type */}
          <div>
            <label
              htmlFor="record-type"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Record type
            </label>

            <div className="relative">
              <select
                id="record-type"
                value={recordType}
                onChange={(event) =>
                  setRecordType(event.target.value)
                }
                disabled={isSubmitting}
                className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 pr-10 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 disabled:bg-slate-50"
              >
                <option value="" disabled>
                  Select record type
                </option>

                {RECORD_TYPES.map((type) => (
                  <option
                    key={type.value}
                    value={type.value}
                  >
                    {type.label}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          {/* Record date */}
          <div>
            <label
              htmlFor="record-date"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Record date
              <span className="ml-1 font-normal text-slate-400">
                (optional)
              </span>
            </label>

            <input
              id="record-date"
              type="date"
              value={recordDate}
              onChange={(event) =>
                setRecordDate(event.target.value)
              }
              disabled={isSubmitting}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 disabled:bg-slate-50"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="record-description"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Description
              <span className="ml-1 font-normal text-slate-400">
                (optional)
              </span>
            </label>

            <textarea
              id="record-description"
              rows="4"
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Add any useful context about this record..."
              disabled={isSubmitting}
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 disabled:bg-slate-50"
            />
          </div>

          {/* File upload */}
          <div>
            <label
              htmlFor="medical-record-file"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Medical document
              <span className="ml-1 font-normal text-slate-400">
                (optional)
              </span>
            </label>

            <label
              htmlFor="medical-record-file"
              className={[
                "flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition",
                isSubmitting
                  ? "cursor-not-allowed opacity-60"
                  : "cursor-pointer hover:border-teal-300 hover:bg-teal-50/40",
              ].join(" ")}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-teal-600 shadow-sm">
                <Upload size={20} />
              </div>

              <p className="mt-3 text-sm font-semibold text-slate-700">
                {file
                  ? file.name
                  : "Choose a medical document"}
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                Select a document from your device.
              </p>

              <input
                id="medical-record-file"
                type="file"
                className="sr-only"
                disabled={isSubmitting}
                onChange={(event) =>
                  setFile(
                    event.target.files?.[0] ?? null,
                  )
                }
              />
            </label>
          </div>

          {/* Security notice */}
          <div className="flex gap-3 rounded-xl border border-teal-100 bg-teal-50 p-4">
            <ShieldCheck
              size={18}
              className="mt-0.5 shrink-0 text-teal-600"
            />

            <p className="text-xs leading-5 text-slate-600">
              Only upload healthcare documents that belong to you
              or that you are authorized to store. Access to medical
              records is subject to your ArovaCare permissions.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={16} />
                  Add record
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function getRecordTypeLabel(recordType) {
  return (
    RECORD_TYPES.find(
      (type) => type.value === recordType,
    )?.label ?? recordType ?? "Other"
  );
}

function getRecordIcon(recordType) {
  if (SCAN_TYPES.includes(recordType)) {
    return createElement(FileImage, {
      size: 20,
    });
  }

  if (recordType === "PRESCRIPTION") {
    return createElement(HeartPulse, {
      size: 20,
    });
  }

  if (
    recordType === "LAB_REPORT" ||
    recordType === "BLOOD_REPORT"
  ) {
    return createElement(Activity, {
      size: 20,
    });
  }

  return createElement(FileText, {
    size: 20,
  });
}

function formatDate(value) {
  if (!value) {
    return "Date not provided";
  }

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value) {
  if (!value) {
    return "Unknown date";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getApiErrorMessage(error, fallback) {
  const data = error?.response?.data;

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  if (data && typeof data === "object") {
    const messages = [];

    Object.entries(data).forEach(
      ([field, value]) => {
        if (Array.isArray(value)) {
          value.forEach((message) => {
            messages.push(
              field === "non_field_errors"
                ? String(message)
                : `${field}: ${String(message)}`,
            );
          });
        } else if (
          typeof value === "string" &&
          value.trim()
        ) {
          messages.push(
            field === "detail"
              ? value
              : `${field}: ${value}`,
          );
        }
      },
    );

    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  return error?.message || fallback;
}

export default PatientMedicalRecords;