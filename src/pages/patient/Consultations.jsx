import { createElement, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  CalendarDays,
  ChevronDown,
  Clock3,
  FileText,
  Filter,
  HeartPulse,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import {
  getPatientConsultation,
  getPatientConsultations,
} from "../../services/consultations";

const STATUS_OPTIONS = [
  "All consultations",
  "Scheduled",
  "Ongoing",
  "Completed",
  "Cancelled",
];

function PatientConsultations() {
  const [consultations, setConsultations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All consultations");
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState("");

  const loadConsultations = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getPatientConsultations();
      setConsultations(Array.isArray(data) ? data : data?.results || []);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.detail ||
          "We could not load your consultations right now.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultations();
  }, []);

  const filteredConsultations = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return consultations.filter((consultation) => {
      const searchableText = [
        consultation.doctor_email,
        consultation.symptoms,
        consultation.clinical_notes,
        consultation.diagnosis,
        consultation.treatment_plan,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !search || searchableText.includes(search);

      const matchesStatus =
        statusFilter === "All consultations" ||
        consultation.status === statusFilter.toUpperCase();

      return matchesSearch && matchesStatus;
    });
  }, [consultations, searchTerm, statusFilter]);

  const scheduledCount = useMemo(
    () =>
      consultations.filter(
        (consultation) => consultation.status === "SCHEDULED",
      ).length,
    [consultations],
  );

  const completedCount = useMemo(
    () =>
      consultations.filter(
        (consultation) => consultation.status === "COMPLETED",
      ).length,
    [consultations],
  );

  const documentedCount = useMemo(
    () =>
      consultations.filter(
        (consultation) =>
          consultation.clinical_notes ||
          consultation.diagnosis ||
          consultation.treatment_plan,
      ).length,
    [consultations],
  );

  const handleOpenConsultation = async (consultationId) => {
    setLoadingDetails(true);
    setError("");

    try {
      const data = await getPatientConsultation(consultationId);
      setSelectedConsultation(data);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.detail ||
          "We could not load this consultation.",
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All consultations");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-teal-600">Patient portal</p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Consultations
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Review your doctor consultations, clinical notes, diagnoses, and
            treatment information available in your healthcare account.
          </p>
        </div>

        <Link
          to="/patient/appointments"
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
        >
          <CalendarDays size={17} />
          View appointments
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={HeartPulse}
          label="Total consultations"
          value={consultations.length}
          description="Consultation records"
        />

        <SummaryCard
          icon={Clock3}
          label="Scheduled"
          value={scheduledCount}
          description="Scheduled consultations"
        />

        <SummaryCard
          icon={Stethoscope}
          label="Completed"
          value={completedCount}
          description="Completed consultations"
        />

        <SummaryCard
          icon={FileText}
          label="Documented"
          value={documentedCount}
          description="Records with clinical information"
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-teal-100 bg-teal-50">
        <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-teal-600 shadow-sm">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-950">
                Consultation information is private
              </h2>

              <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
                Consultation details can contain sensitive healthcare
                information. Access is controlled through your ArovaCare
                account and healthcare access settings.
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

      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-6 py-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="font-semibold text-slate-950">
                My consultations
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your consultation history and available clinical information.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">
              <div className="relative sm:min-w-72">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search consultations"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
                />
              </div>

              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 pr-10 text-sm font-medium text-slate-600 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 sm:w-52"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>

                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {STATUS_OPTIONS.map((option, index) => (
              <FilterChip
                key={option}
                icon={index === 0 ? Filter : undefined}
                label={option}
                active={statusFilter === option}
                onClick={() => setStatusFilter(option)}
              />
            ))}
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <LoadingState />
          ) : error && consultations.length === 0 ? (
            <ErrorState onRetry={loadConsultations} />
          ) : filteredConsultations.length === 0 ? (
            <EmptyConsultations
              searchTerm={searchTerm}
              statusFilter={statusFilter}
              onClearFilters={clearFilters}
            />
          ) : (
            <div className="space-y-3">
              {filteredConsultations.map((consultation) => (
                <ConsultationRow
                  key={consultation.id}
                  consultation={consultation}
                  onOpen={handleOpenConsultation}
                />
              ))}
            </div>
          )}

          {error && consultations.length > 0 && (
            <div className="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <InformationCard
          icon={HeartPulse}
          title="What is stored here?"
          description="Consultation records may contain information documented during your healthcare visit."
        >
          <InformationItem>
            Symptoms and information discussed during consultation
          </InformationItem>
          <InformationItem>
            Clinical notes and observations
          </InformationItem>
          <InformationItem>
            Diagnosis and treatment information
          </InformationItem>
          <InformationItem>
            Consultation status and associated appointment details
          </InformationItem>
        </InformationCard>

        <InformationCard
          icon={Stethoscope}
          title="Your care history"
          description="Keep your consultation history organized alongside your medical records."
        >
          <InformationItem>
            Review previous consultation information when available
          </InformationItem>
          <InformationItem>
            Keep related medical records accessible for future care
          </InformationItem>
          <InformationItem>
            Follow up with your healthcare professional when additional care
            is required
          </InformationItem>
          <InformationItem>
            Use your appointment history to keep track of scheduled care
          </InformationItem>
        </InformationCard>
      </section>

      {selectedConsultation && (
        <ConsultationDetails
          consultation={selectedConsultation}
          onClose={() => setSelectedConsultation(null)}
        />
      )}

      {loadingDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 px-4">
          <div className="rounded-2xl bg-white px-6 py-5 shadow-xl">
            <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
              <RefreshCw size={17} className="animate-spin text-teal-600" />
              Loading consultation...
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ icon, label, value, description }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
          {createElement(icon, { size: 19, strokeWidth: 1.9 })}
        </div>

        <span className="text-2xl font-bold tracking-tight text-slate-950">
          {value}
        </span>
      </div>

      <div className="mt-5">
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function FilterChip({ icon, label, active, onClick }) {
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

function LoadingState() {
  return (
    <div className="flex min-h-96 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
        <RefreshCw size={17} className="animate-spin text-teal-600" />
        Loading consultations...
      </div>
    </div>
  );
}

function ErrorState({ onRetry }) {
  return (
    <div className="flex min-h-96 flex-col items-center justify-center rounded-xl border border-dashed border-rose-200 bg-rose-50/40 px-6 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-rose-500 shadow-sm">
        <HeartPulse size={25} strokeWidth={1.8} />
      </div>

      <h3 className="mt-5 text-base font-semibold text-slate-900">
        Unable to load consultations
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        We could not retrieve your consultation records. Please try again.
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
      >
        <RefreshCw size={15} />
        Try again
      </button>
    </div>
  );
}

function EmptyConsultations({
  searchTerm,
  statusFilter,
  onClearFilters,
}) {
  const hasFilters =
    searchTerm.trim().length > 0 ||
    statusFilter !== "All consultations";

  return (
    <div className="flex min-h-96 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
        {hasFilters ? (
          <Search size={25} strokeWidth={1.8} />
        ) : (
          <HeartPulse size={25} strokeWidth={1.8} />
        )}
      </div>

      <h3 className="mt-5 text-base font-semibold text-slate-900">
        {hasFilters ? "No matching consultations" : "No consultations yet"}
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        {hasFilters
          ? "No consultations match your current search or filter. Try changing your filters."
          : "Your consultation records will appear here after consultations are available in your account."}
      </p>

      {hasFilters ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-6 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Clear filters
        </button>
      ) : (
        <Link
          to="/patient/appointments"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          <CalendarDays size={17} />
          View appointments
        </Link>
      )}
    </div>
  );
}

function ConsultationRow({ consultation, onOpen }) {
  return (
    <div className="group flex flex-col gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 hover:shadow-sm sm:flex-row sm:items-center">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
        <HeartPulse size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            Consultation #{consultation.id}
          </h3>

          <span
            className={[
              "rounded-full px-2 py-1 text-[11px] font-medium",
              statusClasses(consultation.status),
            ].join(" ")}
          >
            {formatStatus(consultation.status)}
          </span>
        </div>

        <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
          {consultation.diagnosis ||
            consultation.clinical_notes ||
            consultation.symptoms ||
            "No clinical summary has been documented."}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1">
            <CalendarDays size={13} />
            {formatDate(consultation.created_at)}
          </span>

          <span className="inline-flex items-center gap-1">
            <Stethoscope size={13} />
            {consultation.doctor_email || "Doctor unavailable"}
          </span>

          <span className="inline-flex items-center gap-1">
            <FileText size={13} />
            Appointment #
            {consultation.appointment_id || consultation.appointment}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpen(consultation.id)}
        className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
      >
        <FileText size={14} />
        View details
      </button>
    </div>
  );
}

function ConsultationDetails({ consultation, onClose }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/40 px-4 py-8">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-600">
              Consultation #{consultation.id}
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-950">
              Consultation details
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className={[
                  "rounded-full px-2.5 py-1 text-xs font-semibold",
                  statusClasses(consultation.status),
                ].join(" ")}
              >
                {formatStatus(consultation.status)}
              </span>

              <span className="text-sm text-slate-500">
                {consultation.doctor_email ||
                  "Doctor information unavailable"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Close
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <DetailItem
              label="Recorded"
              value={formatDate(consultation.created_at)}
            />

            <DetailItem
              label="Appointment"
              value={`#${
                consultation.appointment_id || consultation.appointment
              }`}
            />

            <DetailItem
              label="Updated"
              value={formatDate(consultation.updated_at)}
            />
          </div>

          <DetailSection title="Symptoms">
            <DetailText value={consultation.symptoms} />
          </DetailSection>

          <DetailSection title="Clinical notes">
            <DetailText value={consultation.clinical_notes} />
          </DetailSection>

          <DetailSection title="Diagnosis">
            <DetailText value={consultation.diagnosis} />
          </DetailSection>

          <DetailSection title="Treatment plan">
            <DetailText value={consultation.treatment_plan} />
          </DetailSection>
        </div>
      </div>
    </div>
  );
}

function DetailSection({ title, children }) {
  return (
    <section>
      <h3 className="text-sm font-semibold text-slate-950">{title}</h3>
      <div className="mt-2 rounded-xl bg-slate-50 p-4">{children}</div>
    </section>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}

function DetailText({ value }) {
  return (
    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
      {value || "No information has been documented."}
    </p>
  );
}

function InformationCard({ icon, title, description, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
          {createElement(icon, { size: 19 })}
        </div>

        <div>
          <h2 className="font-semibold text-slate-950">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">{children}</div>
    </section>
  );
}

function InformationItem({ children }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3">
      <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
      <p className="text-sm leading-6 text-slate-600">{children}</p>
    </div>
  );
}

function formatStatus(status) {
  if (!status) return "Unknown";
  return status.charAt(0) + status.slice(1).toLowerCase();
}

function statusClasses(status) {
  switch (status) {
    case "SCHEDULED":
      return "bg-blue-50 text-blue-700";
    case "ONGOING":
      return "bg-amber-50 text-amber-700";
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-700";
    case "CANCELLED":
      return "bg-rose-50 text-rose-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default PatientConsultations;