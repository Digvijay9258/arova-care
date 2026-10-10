import { createElement, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  Search,
  ShieldCheck,
  UserCheck,
  UserRound,
  Users,
} from "lucide-react";
import { getAdminUsers, getListData } from "../../services/admin";

const statusOptions = [
  { value: "ALL", label: "All statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

function AdminPatients() {
  const patientsQuery = useQuery({
    queryKey: ["admin", "users", "PATIENT"],
    queryFn: () => getAdminUsers({ role: "PATIENT" }),
  });
  const patients = getListData({ data: patientsQuery.data }).map((user) => ({
    id: user.id,
    name: user.email,
    email: user.email,
    status: user.is_active ? "ACTIVE" : "INACTIVE",
    accountStatus: user.is_verified ? "Verified" : "Unverified",
  }));
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const filteredPatients = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return patients.filter((patient) => {
      const matchesSearch =
        !normalizedSearch ||
        patient.name?.toLowerCase().includes(normalizedSearch) ||
        patient.email?.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        status === "ALL" || patient.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [patients, search, status]);

  const summaryCards = [
    {
      label: "Total patients",
      value: patients.length,
      icon: Users,
    },
    {
      label: "Active",
      value: patients.filter((patient) => patient.status === "ACTIVE").length,
      icon: UserCheck,
    },
    {
      label: "Inactive",
      value: patients.filter((patient) => patient.status === "INACTIVE").length,
      icon: UserRound,
    },
    {
      label: "Protected accounts",
      value: patients.length,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
          <UserRound size={14} />
          Patient administration
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Patient Management
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Manage patient accounts and review account status while maintaining
          appropriate privacy and access controls.
        </p>
      </section>

      <section className="rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-700 shadow-sm">
            <ShieldCheck size={18} />
          </div>

          <div>
            <p className="text-sm font-semibold text-blue-900">
              Patient privacy
            </p>

            <p className="mt-1 text-xs leading-5 text-blue-800">
              Patient information should only be accessed by authorized
              administrators and only for legitimate platform-management
              purposes. Clinical information should remain protected.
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
                Registered patients
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Search and review patient accounts from the platform.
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
                  placeholder="Search patients..."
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

        {patientsQuery.isLoading ? <p className="py-12 text-center text-sm text-slate-500">Loading patients…</p> : patientsQuery.isError ? <p className="py-12 text-center text-sm text-rose-600">Unable to load patient accounts. Check your admin access and try again.</p> : filteredPatients.length === 0 ? (
          <EmptyPatientsState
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
                    Contact
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Account
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredPatients.map((patient) => (
                  <PatientRow key={patient.id} patient={patient} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <ShieldCheck size={17} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Administrative access guidance
            </h2>

            <p className="mt-1 max-w-3xl text-xs leading-5 text-slate-500">
              Patient account management should follow least-privilege
              principles, authorization checks, audit logging, and applicable
              privacy requirements.
            </p>
          </div>
        </div>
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

function EmptyPatientsState({ hasFilters }) {
  return (
    <div className="px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <UserRound size={24} />
      </div>

      <h3 className="mt-5 text-sm font-semibold text-slate-900">
        {hasFilters
          ? "No patients match the current filters"
          : "No patients available yet"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {hasFilters
          ? "Try changing the search term or status filter."
          : "Patient accounts will appear here when available."}
      </p>
    </div>
  );
}

function PatientRow({ patient }) {
  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="px-5 py-4">
        <p className="text-sm font-semibold text-slate-900">
          {patient.name}
        </p>
      </td>

      <td className="px-5 py-4 text-sm text-slate-600">
        {patient.email || "Not available"}
      </td>

      <td className="px-5 py-4 text-sm text-slate-600">
        {patient.status || "Unknown"}
      </td>

      <td className="px-5 py-4 text-sm text-slate-600">
        {patient.accountStatus || "Active"}
      </td>

      <td className="px-5 py-4 text-right">
        <button
          type="button"
          className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          View
        </button>
      </td>
    </tr>
  );
}

export default AdminPatients;
