import { createElement, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  Activity,
  CalendarDays,
  Eye,
  Filter,
  Search,
  ShieldCheck,
} from "lucide-react";
import { getAdminAuditLogs, getListData } from "../../services/admin";

const actionOptions = [
  { value: "ALL", label: "All actions" },
  { value: "CREATE", label: "Create" },
  { value: "READ", label: "Read" },
  { value: "UPDATE", label: "Update" },
  { value: "DELETE", label: "Delete" },
  { value: "LOGIN", label: "Login" },
  { value: "LOGOUT", label: "Logout" },
  { value: "GRANT_ACCESS", label: "Grant access" },
  { value: "REVOKE_ACCESS", label: "Revoke access" },
];

function AdminAuditLogs() {
  const logsQuery = useQuery({ queryKey: ["admin", "audit-logs"], queryFn: () => getAdminAuditLogs() });
  const auditLogs = getListData({ data: logsQuery.data }).map((log) => ({
    ...log,
    user: log.user_email,
    resourceType: log.resource_type,
    resourceId: log.resource_id,
    ipAddress: log.ip_address,
    createdAt: log.created_at ? new Date(log.created_at).toLocaleString() : "—",
  }));
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("ALL");

  const filteredLogs = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return auditLogs.filter((log) => {
      const matchesSearch =
        !normalizedSearch ||
        log.user?.toLowerCase().includes(normalizedSearch) ||
        log.resourceType?.toLowerCase().includes(normalizedSearch) ||
        log.resourceId?.toLowerCase().includes(normalizedSearch) ||
        log.ipAddress?.toLowerCase().includes(normalizedSearch);

      const matchesAction =
        action === "ALL" || log.action === action;

      return matchesSearch && matchesAction;
    });
  }, [auditLogs, search, action]);

  const summaryCards = [
    {
      label: "Total events",
      value: auditLogs.length,
      icon: Activity,
    },
    {
      label: "Create events",
      value: auditLogs.filter((log) => log.action === "CREATE").length,
      icon: ShieldCheck,
    },
    {
      label: "Read events",
      value: auditLogs.filter((log) => log.action === "READ").length,
      icon: Eye,
    },
    {
      label: "Login events",
      value: auditLogs.filter((log) => log.action === "LOGIN").length,
      icon: CalendarDays,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
          <Activity size={14} />
          Security monitoring
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Audit Logs
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Monitor important platform activities and security events.
        </p>
      </section>

      {/* Security notice */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-amber-700 shadow-sm">
            <ShieldCheck size={18} />
          </div>

          <div>
            <p className="text-sm font-semibold text-amber-900">
              Sensitive security information
            </p>

            <p className="mt-1 text-xs leading-5 text-amber-800">
              Audit logs should be accessible only to authorized
              administrators. Logs should not expose passwords, tokens,
              medical content, or other unnecessary sensitive information.
            </p>
          </div>
        </div>
      </section>

      {/* Summary */}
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

      {/* Logs */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Activity history
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Search and filter recorded platform events.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* Search */}
              <div className="relative sm:w-72">
                <Search
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search logs..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
                />
              </div>

              {/* Action filter */}
              <div className="relative">
                <Filter
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={action}
                  onChange={(event) => setAction(event.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:bg-white"
                >
                  {actionOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {logsQuery.isLoading ? <p className="py-12 text-center text-sm text-slate-500">Loading audit events…</p> : logsQuery.isError ? <p className="py-12 text-center text-sm text-rose-600">Unable to load audit events. Check your admin access and try again.</p> : filteredLogs.length === 0 ? (
          <EmptyLogsState
            hasFilters={Boolean(search.trim()) || action !== "ALL"}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-left">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    User
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Action
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Resource
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    IP address
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Date
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map((log) => (
                  <AuditLogRow key={log.id} log={log} />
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
          <p className="text-xs font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
            {value}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          {icon && createElement(icon, { size: 18 })}
        </div>
      </div>
    </div>
  );
}

function EmptyLogsState({ hasFilters }) {
  return (
    <div className="px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Activity size={24} />
      </div>

      <h3 className="mt-5 text-sm font-semibold text-slate-900">
        {hasFilters
          ? "No matching audit events"
          : "No audit events available yet"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {hasFilters
          ? "Try changing the search term or action filter."
          : "Recorded platform activities will appear here once the admin API is connected."}
      </p>
    </div>
  );
}

function AuditLogRow({ log }) {
  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="px-5 py-4 text-sm text-slate-700">
        {log.user || "System"}
      </td>

      <td className="px-5 py-4">
        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
          {log.action}
        </span>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm font-medium text-slate-800">
          {log.resourceType || "Unknown"}
        </p>

        {log.resourceId && (
          <p className="mt-1 text-xs text-slate-500">
            #{log.resourceId}
          </p>
        )}
      </td>

      <td className="px-5 py-4 text-sm text-slate-600">
        {log.ipAddress || "—"}
      </td>

      <td className="px-5 py-4 text-sm text-slate-600">
        {log.createdAt || "—"}
      </td>
    </tr>
  );
}

export default AdminAuditLogs;
