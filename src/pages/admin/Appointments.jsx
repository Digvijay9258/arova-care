import { createElement, useMemo, useState } from "react";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";

const appointments = [];

const statusOptions = [
  { value: "ALL", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "COMPLETED", label: "Completed" },
];

function AdminAppointments() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const filteredAppointments = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return appointments.filter((appointment) => {
      const matchesSearch =
        !normalizedSearch ||
        appointment.patientName
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        appointment.patientEmail
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        appointment.doctorName
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        appointment.doctorEmail
          ?.toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        status === "ALL" || appointment.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  const summaryCards = [
    {
      label: "Total appointments",
      value: appointments.length,
      icon: CalendarDays,
    },
    {
      label: "Pending",
      value: appointments.filter(
        (appointment) => appointment.status === "PENDING"
      ).length,
      icon: Clock3,
    },
    {
      label: "Accepted",
      value: appointments.filter(
        (appointment) => appointment.status === "ACCEPTED"
      ).length,
      icon: CheckCircle2,
    },
    {
      label: "Completed",
      value: appointments.filter(
        (appointment) => appointment.status === "COMPLETED"
      ).length,
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
          <CalendarDays size={14} />
          Appointment administration
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Appointment Management
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Monitor appointment activity between patients and verified doctors.
        </p>
      </section>

      <section className="rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-700 shadow-sm">
            <ShieldCheck size={18} />
          </div>

          <div>
            <p className="text-sm font-semibold text-blue-900">
              Appointment privacy
            </p>

            <p className="mt-1 text-xs leading-5 text-blue-800">
              Administrative access should be limited to platform-management
              information. Clinical conversation and medical records remain
              protected.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <SummaryCard
            key={card.label}
            label={card.label}
            value={card.value}
            icon={card.icon}
          />
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Appointments
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Search and monitor appointment records.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative sm:w-72">
                <Search
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search appointments..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
                />
              </div>

              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:bg-white"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filteredAppointments.length === 0 ? (
          <EmptyAppointmentsState
            hasFilters={Boolean(search.trim()) || status !== "ALL"}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-left">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Patient
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Doctor
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Date
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Time
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredAppointments.map((appointment) => (
                  <AppointmentRow
                    key={appointment.id}
                    appointment={appointment}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function SummaryCard({ label, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>

          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
            {value}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          {createElement(icon, { size: 18 })}
        </div>
      </div>
    </div>
  );
}

function EmptyAppointmentsState({ hasFilters }) {
  return (
    <div className="px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <CalendarDays size={24} />
      </div>

      <h3 className="mt-5 text-sm font-semibold text-slate-900">
        {hasFilters
          ? "No appointments match the current filters"
          : "No appointments available yet"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {hasFilters
          ? "Try changing the search term or appointment status."
          : "Appointment records will appear here after the administration portal is connected to the ArovaCare backend."}
      </p>
    </div>
  );
}

function AppointmentRow({ appointment }) {
  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="px-5 py-4">
        <p className="text-sm font-semibold text-slate-900">
          {appointment.patientName}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {appointment.patientEmail}
        </p>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm font-semibold text-slate-900">
          {appointment.doctorName}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {appointment.doctorEmail}
        </p>
      </td>

      <td className="px-5 py-4 text-sm text-slate-600">
        {appointment.date}
      </td>

      <td className="px-5 py-4 text-sm text-slate-600">
        {appointment.time}
      </td>

      <td className="px-5 py-4">
        <StatusBadge status={appointment.status} />
      </td>
    </tr>
  );
}

function StatusBadge({ status }) {
  const labels = {
    PENDING: "Pending",
    ACCEPTED: "Accepted",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
    COMPLETED: "Completed",
  };

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
      {status === "CANCELLED" || status === "REJECTED" ? (
        <XCircle size={13} />
      ) : (
        <CheckCircle2 size={13} />
      )}

      {labels[status] || "Unknown"}
    </span>
  );
}

export default AdminAppointments;