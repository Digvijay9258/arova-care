import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  UserRound,
  XCircle,
} from "lucide-react";

import { getDoctorConsultations } from "../../services/doctorConsultations";

const STATUS_CONFIG = {
  SCHEDULED: {
    label: "Scheduled",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  ONGOING: {
    label: "Ongoing",
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  CANCELLED: {
    label: "Cancelled",
    className:
      "bg-slate-100 text-slate-600 border-slate-200",
  },
};

const FILTER_OPTIONS = [
  { value: "ALL", label: "All" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "ONGOING", label: "Ongoing" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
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

    return typeof value === "string" && value.trim();
  });

  if (Array.isArray(firstValue)) {
    return String(firstValue[0]);
  }

  if (typeof firstValue === "string") {
    return firstValue;
  }

  return "Unable to load consultations.";
}

function normalizeConsultations(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.consultations)) {
    return data.consultations;
  }

  return [];
}

function formatDateTime(value) {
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

function formatAppointmentDate(consultation) {
  const appointment = consultation?.appointment;

  if (
    appointment &&
    typeof appointment === "object"
  ) {
    if (appointment.appointment_date) {
      const date = new Date(
        `${appointment.appointment_date}${
          appointment.appointment_time
            ? `T${appointment.appointment_time}`
            : ""
        }`,
      );

      if (!Number.isNaN(date.getTime())) {
        return date.toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        });
      }
    }
  }

  if (consultation?.created_at) {
    return formatDateTime(consultation.created_at);
  }

  return "Date unavailable";
}

function getPatientName(consultation) {
  return (
    consultation?.patient_name ||
    consultation?.patient_full_name ||
    consultation?.patient_email ||
    (consultation?.patient !== undefined &&
    consultation?.patient !== null
      ? `Patient #${consultation.patient}`
      : "Patient")
  );
}

function getPatientEmail(consultation) {
  return consultation?.patient_email || "";
}

function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || {
    label: status || "Unknown",
    className:
      "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

function SummaryCard({ label, value, icon }) {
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

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <Icon size={19} />
        </div>
      </div>
    </div>
  );
}

function ConsultationCard({ consultation }) {
  const patientName = getPatientName(consultation);
  const patientEmail = getPatientEmail(consultation);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <UserRound size={19} />
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-slate-900">
                {patientName}
              </h2>

              {patientEmail && (
                <div className="mt-2 flex min-w-0 items-center gap-2 text-sm text-slate-500">
                  <Mail size={15} className="shrink-0" />

                  <span className="truncate">
                    {patientEmail}
                  </span>
                </div>
              )}
            </div>
          </div>

          <StatusBadge status={consultation?.status} />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-400">
              <CalendarDays size={14} />
              Consultation
            </div>

            <p className="mt-2 text-sm font-medium text-slate-800">
              {formatAppointmentDate(consultation)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-400">
              <FileText size={14} />
              Consultation ID
            </div>

            <p className="mt-2 text-sm font-medium text-slate-800">
              {consultation?.id ?? "Unavailable"}
            </p>
          </div>
        </div>

        {consultation?.symptoms && (
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Symptoms
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-700">
              {consultation.symptoms}
            </p>
          </div>
        )}

        {consultation?.diagnosis && (
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Diagnosis
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-700">
              {consultation.diagnosis}
            </p>
          </div>
        )}

        {consultation?.clinical_notes && (
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Clinical notes
            </p>

            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
              {consultation.clinical_notes}
            </p>
          </div>
        )}

        {consultation?.treatment_plan && (
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Treatment plan
            </p>

            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
              {consultation.treatment_plan}
            </p>
          </div>
        )}

        <div className="flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
          <Clock3 size={14} />

          <span>
            Created{" "}
            {consultation?.created_at
              ? formatDateTime(consultation.created_at)
              : "date unavailable"}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function DoctorConsultations() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["doctor-consultations"],
    queryFn: getDoctorConsultations,
  });

  const consultations = useMemo(
    () => normalizeConsultations(data),
    [data],
  );

  const filteredConsultations = useMemo(() => {
    const term = search.trim().toLowerCase();

    return consultations.filter((consultation) => {
      if (
        filter !== "ALL" &&
        consultation?.status !== filter
      ) {
        return false;
      }

      if (!term) {
        return true;
      }

      const searchableText = [
        getPatientName(consultation),
        consultation?.patient_email,
        consultation?.doctor_email,
        consultation?.symptoms,
        consultation?.clinical_notes,
        consultation?.diagnosis,
        consultation?.treatment_plan,
        consultation?.status,
        consultation?.id,
      ]
        .filter(
          (value) =>
            value !== undefined &&
            value !== null &&
            String(value).trim() !== "",
        )
        .map((value) => String(value))
        .join(" ")
        .toLowerCase();

      return searchableText.includes(term);
    });
  }, [consultations, filter, search]);

  const summary = useMemo(
    () => ({
      total: consultations.length,

      scheduled: consultations.filter(
        (consultation) =>
          consultation?.status === "SCHEDULED",
      ).length,

      ongoing: consultations.filter(
        (consultation) =>
          consultation?.status === "ONGOING",
      ).length,

      completed: consultations.filter(
        (consultation) =>
          consultation?.status === "COMPLETED",
      ).length,
    }),
    [consultations],
  );

  if (isLoading) {
    return (
      <div className="flex min-h-105 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading consultations...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <h1 className="text-lg font-semibold text-rose-900">
          Unable to load consultations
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
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Consultations
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review consultation records associated with your doctor account.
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
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total"
          value={summary.total}
          icon={Activity}
        />

        <SummaryCard
          label="Scheduled"
          value={summary.scheduled}
          icon={Clock3}
        />

        <SummaryCard
          label="Ongoing"
          value={summary.ongoing}
          icon={Activity}
        />

        <SummaryCard
          label="Completed"
          value={summary.completed}
          icon={CheckCircle2}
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
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search patient, diagnosis or symptoms..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTER_OPTIONS.map((option) => {
              const active = filter === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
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

      {filteredConsultations.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <FileText size={21} />
          </div>

          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No consultations found
          </h2>

          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            Consultation records will appear here when they are available for your doctor account.
          </p>
        </section>
      ) : (
        <section className="grid gap-4 xl:grid-cols-2">
          {filteredConsultations.map((consultation) => (
            <ConsultationCard
              key={consultation.id}
              consultation={consultation}
            />
          ))}
        </section>
      )}
    </div>
  );
}