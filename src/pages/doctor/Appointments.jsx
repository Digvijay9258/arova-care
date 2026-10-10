import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Check,
  Clock3,
  Loader2,
  RefreshCw,
  Search,
  Stethoscope,
  User,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  getDoctorAppointments,
  updateDoctorAppointmentStatus,
} from "../../services/doctorAppointments";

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

const FILTERS = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "COMPLETED", label: "Completed" },
  { value: "REJECTED", label: "Rejected" },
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

  if (data.detail) {
    return data.detail;
  }

  if (data.error) {
    return data.error;
  }

  if (data.message) {
    return data.message;
  }

  const firstField = Object.values(data).find((value) => {
    if (Array.isArray(value)) {
      return value.length > 0;
    }

    return typeof value === "string" && value.trim();
  });

  if (Array.isArray(firstField)) {
    return firstField[0];
  }

  if (typeof firstField === "string") {
    return firstField;
  }

  return "Unable to complete the request.";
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

function formatDate(dateValue) {
  if (!dateValue) {
    return "Date unavailable";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(timeValue) {
  if (!timeValue) {
    return "Time unavailable";
  }

  const raw = String(timeValue);

  if (raw.includes("T")) {
    const date = new Date(raw);

    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
      });
    }
  }

  const parts = raw.split(":");

  if (parts.length >= 2) {
    const hours = Number(parts[0]);
    const minutes = Number(parts[1]);

    if (
      Number.isFinite(hours) &&
      Number.isFinite(minutes) &&
      hours >= 0 &&
      hours <= 23 &&
      minutes >= 0 &&
      minutes <= 59
    ) {
      const date = new Date();
      date.setHours(hours, minutes, 0, 0);

      return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
      });
    }
  }

  return raw;
}

function formatAppointmentDate(dateValue) {
  if (!dateValue) {
    return "Date unavailable";
  }

  return formatDate(dateValue);
}

function SummaryCard({ label, value, icon }) {
  const Icon = icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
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

function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || {
    label: status || "Unknown",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

function AppointmentCard({ appointment, onUpdate, updatingId }) {
  const isUpdating = updatingId === appointment.id;
  const status = appointment.status;

  const patientName =
    appointment.patient_name ||
    appointment.patient_full_name ||
    appointment.patient_email ||
    "Patient";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-base font-semibold text-slate-900">
              {patientName}
            </h3>

            <StatusBadge status={status} />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-3">
              <CalendarDays size={17} className="text-slate-500" />

              <div>
                <p className="text-xs text-slate-500">Appointment date</p>
                <p className="text-sm font-medium text-slate-800">
                  {formatAppointmentDate(appointment.appointment_date)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-3">
              <Clock3 size={17} className="text-slate-500" />

              <div>
                <p className="text-xs text-slate-500">Time</p>
                <p className="text-sm font-medium text-slate-800">
                  {formatTime(appointment.appointment_time)}
                </p>
              </div>
            </div>
          </div>

          {appointment.patient_email && (
            <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
              <User size={16} />
              <span>{appointment.patient_email}</span>
            </div>
          )}

          {appointment.reason && (
            <div className="mt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Reason
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-700">
                {appointment.reason}
              </p>
            </div>
          )}

          {appointment.notes && (
            <div className="mt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Notes
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-700">
                {appointment.notes}
              </p>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 xl:max-w-xs xl:justify-end">
          {status === "PENDING" && (
            <>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onUpdate(appointment.id, "ACCEPTED")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUpdating ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Check size={16} />
                )}
                Accept
              </button>

              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onUpdate(appointment.id, "REJECTED")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <X size={16} />
                Reject
              </button>
            </>
          )}

          {status === "ACCEPTED" && (
            <>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onUpdate(appointment.id, "COMPLETED")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUpdating ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Check size={16} />
                )}
                Mark completed
              </button>

              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onUpdate(appointment.id, "CANCELLED")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <XCircle size={16} />
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DoctorAppointments() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState(null);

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

  const mutation = useMutation({
    mutationFn: ({ appointmentId, status }) =>
      updateDoctorAppointmentStatus(appointmentId, status),

    onMutate: ({ appointmentId }) => {
      setUpdatingId(appointmentId);
    },

    onSuccess: (_, variables) => {
      const statusLabel =
        STATUS_CONFIG[variables.status]?.label || variables.status;

      toast.success(`Appointment marked as ${statusLabel.toLowerCase()}.`);

      queryClient.invalidateQueries({
        queryKey: ["doctor-appointments"],
      });
    },

    onError: (requestError) => {
      toast.error(extractApiError(requestError));
    },

    onSettled: () => {
      setUpdatingId(null);
    },
  });

  const appointments = useMemo(
    () => normalizeAppointments(data),
    [data],
  );

  const filteredAppointments = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return appointments.filter((appointment) => {
      const matchesStatus =
        statusFilter === "ALL" || appointment.status === statusFilter;

      if (!matchesStatus) {
        return false;
      }

      if (!searchTerm) {
        return true;
      }

      const searchableText = [
        appointment.patient_name,
        appointment.patient_full_name,
        appointment.patient_email,
        appointment.reason,
        appointment.notes,
        appointment.appointment_date,
        appointment.appointment_time,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(searchTerm);
    });
  }, [appointments, search, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: appointments.length,
      pending: appointments.filter(
        (appointment) => appointment.status === "PENDING",
      ).length,
      accepted: appointments.filter(
        (appointment) => appointment.status === "ACCEPTED",
      ).length,
      completed: appointments.filter(
        (appointment) => appointment.status === "COMPLETED",
      ).length,
    };
  }, [appointments]);

  const handleUpdate = (appointmentId, status) => {
    mutation.mutate({
      appointmentId,
      status,
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-105 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading appointments...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <div className="flex items-start gap-3">
          <XCircle className="mt-0.5 text-rose-600" size={20} />

          <div>
            <h2 className="font-semibold text-rose-900">
              Unable to load appointments
            </h2>

            <p className="mt-1 text-sm text-rose-700">
              {extractApiError(error)}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-rose-700 shadow-sm ring-1 ring-inset ring-rose-200 transition hover:bg-rose-100"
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
      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Appointments
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Review and manage your patient appointments.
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
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total"
          value={counts.total}
          icon={CalendarDays}
        />
        <SummaryCard
          label="Pending"
          value={counts.pending}
          icon={Clock3}
        />
        <SummaryCard
          label="Accepted"
          value={counts.accepted}
          icon={Check}
        />
        <SummaryCard
          label="Completed"
          value={counts.completed}
          icon={Stethoscope}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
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
              placeholder="Search patients, email or reason..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((filter) => {
              const active = statusFilter === filter.value;

              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setStatusFilter(filter.value)}
                  className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <CalendarDays size={21} />
          </div>

          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No appointments found
          </h2>

          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            There are no appointments matching the current search and filter.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onUpdate={handleUpdate}
              updatingId={updatingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}