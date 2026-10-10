import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  UserRound,
  Users,
} from "lucide-react";

import { getDoctorAppointments } from "../../services/doctorAppointments";

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  ACCEPTED: {
    label: "Accepted",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
};

const FILTER_OPTIONS = [
  { value: "ALL", label: "All patients" },
  { value: "ACTIVE", label: "Active" },
  { value: "COMPLETED", label: "Completed" },
  { value: "PENDING", label: "Pending" },
];

function extractApiError(error) {
  const data = error?.response?.data;

  if (!data) {
    return error?.message || "Something went wrong.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return typeof data.detail === "string"
      ? data.detail
      : "Unable to load patient information.";
  }

  if (data.error) {
    return typeof data.error === "string"
      ? data.error
      : "Unable to load patient information.";
  }

  if (data.message) {
    return typeof data.message === "string"
      ? data.message
      : "Unable to load patient information.";
  }

  const firstValue = Object.values(data).find((value) => {
    if (Array.isArray(value)) {
      return value.length > 0;
    }

    return typeof value === "string" && value.trim().length > 0;
  });

  if (Array.isArray(firstValue)) {
    return String(firstValue[0]);
  }

  if (typeof firstValue === "string") {
    return firstValue;
  }

  return "Unable to load patient information.";
}

function normalizeAppointments(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.appointments)) {
    return data.appointments;
  }

  return [];
}

function getDateTime(appointment) {
  if (!appointment?.appointment_date) {
    return null;
  }

  const date = String(appointment.appointment_date);

  if (appointment.appointment_time) {
    const time = String(appointment.appointment_time);
    const combined = new Date(`${date}T${time}`);

    if (!Number.isNaN(combined.getTime())) {
      return combined;
    }
  }

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDate(appointment) {
  const date = getDateTime(appointment);

  if (!date) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(appointment) {
  if (!appointment?.appointment_time) {
    return "Time unavailable";
  }

  const value = String(appointment.appointment_time);

  const parts = value.split(":");

  if (parts.length < 2) {
    return value;
  }

  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);

  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return value;
  }

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getPatientKey(appointment) {
  if (
    appointment?.patient !== undefined &&
    appointment?.patient !== null
  ) {
    return `patient-${appointment.patient}`;
  }

  if (appointment?.patient_email) {
    return `email-${appointment.patient_email}`;
  }

  return null;
}

function getPatientLabel(appointment) {
  return (
    appointment?.patient_name ||
    appointment?.patient_full_name ||
    appointment?.patient_email ||
    (appointment?.patient !== undefined &&
    appointment?.patient !== null
      ? `Patient #${appointment.patient}`
      : "Patient")
  );
}

function getPatientGroups(appointments) {
  const groups = new Map();

  appointments.forEach((appointment) => {
    const key = getPatientKey(appointment);

    if (!key) {
      return;
    }

    const existing = groups.get(key);

    if (existing) {
      existing.appointments.push(appointment);
      return;
    }

    groups.set(key, {
      key,
      patientId: appointment?.patient ?? null,
      patientName: getPatientLabel(appointment),
      email: appointment?.patient_email || "",
      appointments: [appointment],
    });
  });

  return Array.from(groups.values()).map((patient) => {
    const sortedAppointments = [...patient.appointments].sort(
      (a, b) => {
        const first = getDateTime(a)?.getTime() || 0;
        const second = getDateTime(b)?.getTime() || 0;

        return second - first;
      },
    );

    const completedCount = patient.appointments.filter(
      (appointment) => appointment?.status === "COMPLETED",
    ).length;

    const acceptedCount = patient.appointments.filter(
      (appointment) => appointment?.status === "ACCEPTED",
    ).length;

    const pendingCount = patient.appointments.filter(
      (appointment) => appointment?.status === "PENDING",
    ).length;

    const latestAppointment = sortedAppointments[0] || null;

    const hasActiveAppointment = patient.appointments.some(
      (appointment) =>
        appointment?.status === "PENDING" ||
        appointment?.status === "ACCEPTED",
    );

    return {
      ...patient,
      appointments: sortedAppointments,
      totalAppointments: patient.appointments.length,
      completedCount,
      acceptedCount,
      pendingCount,
      hasActiveAppointment,
      latestAppointment,
      latestStatus: latestAppointment?.status || null,
    };
  });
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

function PatientCard({ patient }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <UserRound size={19} />
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-slate-900">
                {patient.patientName}
              </h2>

              {patient.patientId !== null && (
                <p className="mt-1 text-xs text-slate-400">
                  Patient ID: {patient.patientId}
                </p>
              )}

              {patient.email && (
                <div className="mt-2 flex min-w-0 items-center gap-2 text-sm text-slate-500">
                  <Mail size={15} className="shrink-0" />

                  <span className="truncate">
                    {patient.email}
                  </span>
                </div>
              )}
            </div>
          </div>

          <StatusBadge status={patient.latestStatus} />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs text-slate-500">
              Appointments
            </p>

            <p className="mt-1 text-lg font-semibold text-slate-900">
              {patient.totalAppointments}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs text-slate-500">
              Completed
            </p>

            <p className="mt-1 text-lg font-semibold text-slate-900">
              {patient.completedCount}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs text-slate-500">
              Pending
            </p>

            <p className="mt-1 text-lg font-semibold text-slate-900">
              {patient.pendingCount}
            </p>
          </div>
        </div>

        {patient.latestAppointment && (
          <div className="border-t border-slate-100 pt-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Latest appointment
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays size={15} />
                    {formatDate(patient.latestAppointment)}
                  </span>

                  <span className="inline-flex items-center gap-2">
                    <Clock3 size={15} />
                    {formatTime(patient.latestAppointment)}
                  </span>
                </div>
              </div>

              {patient.latestAppointment.reason && (
                <p className="max-w-sm text-sm text-slate-500">
                  {patient.latestAppointment.reason}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {patient.completedCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700">
              <CheckCircle2 size={14} />
              {patient.completedCount} completed
            </span>
          )}

          {patient.acceptedCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 size={14} />
              {patient.acceptedCount} accepted
            </span>
          )}

          {patient.pendingCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-700">
              <Clock3 size={14} />
              {patient.pendingCount} pending
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default function DoctorPatients() {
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
    queryKey: ["doctor-appointments"],
    queryFn: getDoctorAppointments,
  });

  const appointments = useMemo(
    () => normalizeAppointments(data),
    [data],
  );

  const patients = useMemo(
    () => getPatientGroups(appointments),
    [appointments],
  );

  const filteredPatients = useMemo(() => {
    const term = search.trim().toLowerCase();

    return patients.filter((patient) => {
      let matchesFilter = true;

      if (filter === "ACTIVE") {
        matchesFilter = patient.hasActiveAppointment;
      }

      if (filter === "COMPLETED") {
        matchesFilter = patient.completedCount > 0;
      }

      if (filter === "PENDING") {
        matchesFilter = patient.pendingCount > 0;
      }

      if (!matchesFilter) {
        return false;
      }

      if (!term) {
        return true;
      }

      const searchableText = [
        patient.patientName,
        patient.email,
        patient.patientId,
        ...patient.appointments.flatMap((appointment) => [
          appointment?.reason,
          appointment?.notes,
          appointment?.status,
          appointment?.appointment_date,
          appointment?.appointment_time,
        ]),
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
  }, [patients, search, filter]);

  const summary = useMemo(
    () => ({
      total: patients.length,

      active: patients.filter(
        (patient) => patient.hasActiveAppointment,
      ).length,

      completed: patients.filter(
        (patient) => patient.completedCount > 0,
      ).length,

      pending: patients.filter(
        (patient) => patient.pendingCount > 0,
      ).length,
    }),
    [patients],
  );

  if (isLoading) {
    return (
      <div className="flex min-h-105 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading patients...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <h1 className="text-lg font-semibold text-rose-900">
          Unable to load patients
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
            Patients
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Patients associated with your appointment records.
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
          label="Total patients"
          value={summary.total}
          icon={Users}
        />

        <SummaryCard
          label="Active"
          value={summary.active}
          icon={UserRound}
        />

        <SummaryCard
          label="With completed visits"
          value={summary.completed}
          icon={CheckCircle2}
        />

        <SummaryCard
          label="With pending visits"
          value={summary.pending}
          icon={Clock3}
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
              placeholder="Search patients..."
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

      {filteredPatients.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Users size={21} />
          </div>

          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No patients found
          </h2>

          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            Patients will appear here once appointment records are
            available for your doctor account.
          </p>
        </section>
      ) : (
        <section className="grid gap-4 xl:grid-cols-2">
          {filteredPatients.map((patient) => (
            <PatientCard
              key={patient.key}
              patient={patient}
            />
          ))}
        </section>
      )}
    </div>
  );
}