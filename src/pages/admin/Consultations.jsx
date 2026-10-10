import { createElement, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Search,
  ShieldCheck,
  Stethoscope,
  Users,
  XCircle,
} from "lucide-react";

const statusOptions = [
  "ALL",
  "SCHEDULED",
  "ONGOING",
  "COMPLETED",
  "CANCELLED",
];

const consultations = [];

function AdminConsultations() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const filteredConsultations = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return consultations.filter((consultation) => {
      const matchesSearch =
        !normalizedSearch ||
        consultation.patient?.toLowerCase().includes(normalizedSearch) ||
        consultation.doctor?.toLowerCase().includes(normalizedSearch) ||
        consultation.id?.toString().toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        status === "ALL" || consultation.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  const overviewCards = [
    {
      label: "Total consultations",
      value: "—",
      note: "Waiting for API data",
      icon: Stethoscope,
    },
    {
      label: "Scheduled",
      value: "—",
      note: "Live data pending",
      icon: CalendarDays,
    },
    {
      label: "Ongoing",
      value: "—",
      note: "Live data pending",
      icon: Activity,
    },
    {
      label: "Completed",
      value: "—",
      note: "Live data pending",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-xl sm:p-8">
        <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300 ring-1 ring-teal-400/20">
              <Stethoscope size={21} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-300">
                Clinical operations
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                Consultations
              </h1>
            </div>
          </div>

          <div className="max-w-2xl">
            <p className="text-sm leading-6 text-slate-300 sm:text-base">
              Monitor consultation activity across the ArovaCare platform.
              Patient and doctor information will appear here once the
              consultation API is connected.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/admin/appointments"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              <CalendarDays size={16} />
              View appointments
            </Link>

            <Link
              to="/admin/doctors"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Users size={16} />
              Manage doctors
            </Link>
          </div>
        </div>
      </section>

      {/* Security notice */}
      <section className="rounded-2xl border border-teal-100 bg-teal-50/70 p-5">
        <div className="flex gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-teal-600 shadow-sm">
            <ShieldCheck size={19} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Protected clinical workspace
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
              Consultation information contains sensitive healthcare data.
              Access, visibility, and future actions should remain controlled
              by backend permissions and audit logging.
            </p>
          </div>
        </div>
      </section>

      {/* Overview */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-950">
            Consultation overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Live consultation metrics will be loaded from the backend.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {overviewCards.map((card) => (
            <OverviewCard key={card.label} card={card} />
          ))}
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Consultation records
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Search and filter consultation records.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
              <div className="relative min-w-0 sm:w-72">
                <Search
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search patient, doctor or ID"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
              >
                {statusOptions.map((option) => (
                  <option key={option} value={option}>
                    {option === "ALL"
                      ? "All statuses"
                      : option.charAt(0) + option.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Consultation
                </th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Patient
                </th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Doctor
                </th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Schedule
                </th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </th>
                <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredConsultations.length > 0 ? (
                filteredConsultations.map((consultation) => (
                  <ConsultationRow
                    key={consultation.id}
                    consultation={consultation}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-16">
                    <EmptyConsultationsState
                      hasFilters={Boolean(search.trim()) || status !== "ALL"}
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Operations */}
      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Consultation activity
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Activity trends will appear after API integration.
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <Activity size={18} />
            </div>
          </div>

          <div className="mt-6 flex min-h-52 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70">
            <div className="max-w-sm px-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
                <Activity size={20} />
              </div>

              <p className="mt-4 text-sm font-semibold text-slate-700">
                No activity data yet
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                Connect the consultation API to display real operational
                activity here.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Consultation workflow
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Related administrative areas.
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <FileText size={18} />
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <WorkflowLink
              to="/admin/appointments"
              icon={CalendarDays}
              title="Appointments"
              description="Review appointment lifecycle and scheduling."
            />

            <WorkflowLink
              to="/admin/doctors"
              icon={Stethoscope}
              title="Doctors"
              description="Manage registered healthcare professionals."
            />

            <WorkflowLink
              to="/admin/patients"
              icon={Users}
              title="Patients"
              description="Review patient accounts and platform access."
            />

            <WorkflowLink
              to="/admin/audit-logs"
              icon={ShieldCheck}
              title="Audit logs"
              description="Review security-sensitive administrative activity."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function OverviewCard({ card }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {card.label}
          </p>

          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            {card.value}
          </p>

          <p className="mt-2 text-xs text-slate-500">{card.note}</p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
          {createElement(card.icon, { size: 18 })}
        </div>
      </div>
    </div>
  );
}

function ConsultationRow({ consultation }) {
  return (
    <tr className="border-b border-slate-100 last:border-b-0">
      <td className="px-5 py-4">
        <p className="text-sm font-semibold text-slate-900">
          #{consultation.id}
        </p>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm font-medium text-slate-800">
          {consultation.patient || "—"}
        </p>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm text-slate-700">
          {consultation.doctor || "—"}
        </p>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm text-slate-700">
          {consultation.scheduledAt || "—"}
        </p>
      </td>

      <td className="px-5 py-4">
        <StatusBadge status={consultation.status} />
      </td>

      <td className="px-5 py-4 text-right">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
        >
          View
          <ArrowRight size={14} />
        </button>
      </td>
    </tr>
  );
}

function StatusBadge({ status }) {
  const styles = {
    SCHEDULED: "bg-blue-50 text-blue-700",
    ONGOING: "bg-amber-50 text-amber-700",
    COMPLETED: "bg-emerald-50 text-emerald-700",
    CANCELLED: "bg-rose-50 text-rose-700",
  };

  return (
    <span
      className={[
        "inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold",
        styles[status] || "bg-slate-100 text-slate-600",
      ].join(" ")}
    >
      {status || "UNKNOWN"}
    </span>
  );
}

function EmptyConsultationsState({ hasFilters }) {
  return (
    <div className="mx-auto max-w-md text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        {hasFilters ? <Search size={22} /> : <Clock3 size={22} />}
      </div>

      <h3 className="mt-4 text-sm font-semibold text-slate-800">
        {hasFilters
          ? "No matching consultations"
          : "No consultation records available"}
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {hasFilters
          ? "Try changing the search text or status filter."
          : "Consultation records will appear here when the backend API is connected and returns data."}
      </p>
    </div>
  );
}

function WorkflowLink({ to, icon, title, description }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-teal-100 hover:bg-teal-50/40"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500 transition group-hover:bg-white group-hover:text-teal-600">
        {createElement(icon, { size: 18 })}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-800">{title}</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>

      <ArrowRight
        size={16}
        className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-600"
      />
    </Link>
  );
}

export default AdminConsultations;