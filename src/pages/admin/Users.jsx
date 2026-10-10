import { createElement, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  Search,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { getAdminUsers, getListData, updateAdminUserStatus } from "../../services/admin";

function AdminUsers() {
  const queryClient = useQueryClient();
  const usersQuery = useQuery({ queryKey: ["admin", "users"], queryFn: () => getAdminUsers() });
  const statusMutation = useMutation({
    mutationFn: (userId) => updateAdminUserStatus(userId, {}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const allUsers = getListData({ data: usersQuery.data }).map((user) => ({
    ...user,
    name: user.email,
    status: user.is_active ? "ACTIVE" : "INACTIVE",
    createdAt: user.created_at ? new Date(user.created_at).toLocaleDateString() : "—",
  }));

  const users = useMemo(() => {
    const items = allUsers;
    const search = searchTerm.toLowerCase().trim();

    return items.filter((user) => {
      const matchesSearch =
        !search ||
        user.name.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search);

      const matchesRole =
        roleFilter === "ALL" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [allUsers, searchTerm, roleFilter]);
  const countRole = (role) => allUsers.filter((user) => user.role === role).length;

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}
      <section>
        <p className="text-sm font-medium text-teal-600">
          Administration
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          User Management
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Review registered ArovaCare accounts and manage platform
          user access.
        </p>
      </section>

      {/* Security notice */}
      <section className="overflow-hidden rounded-2xl border border-teal-100 bg-teal-50">
        <div className="flex gap-4 p-5 sm:p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-teal-600 shadow-sm">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-950">
              Protect user information
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
              User accounts may be associated with sensitive
              healthcare information. Only access and manage accounts
              for legitimate administrative purposes.
            </p>
          </div>
        </div>
      </section>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          icon={Users}
          label="Total users"
          value={allUsers.length}
          description="Users currently loaded"
        />

        <SummaryCard
          icon={UserRound}
          label="Patients"
          value={countRole("PATIENT")}
          description="Patient accounts"
        />

        <SummaryCard
          icon={ShieldCheck}
          label="Doctors"
          value={countRole("DOCTOR")}
          description="Doctor accounts"
        />

        <SummaryCard
          icon={Users}
          label="Administrators"
          value={countRole("ADMIN")}
          description="Administrative accounts"
        />
      </section>

      {/* User records */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <h2 className="font-semibold text-slate-950">
                User accounts
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Search and filter registered platform users.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* Search */}
              <div className="relative sm:w-72">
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
                  placeholder="Search users"
                  aria-label="Search users"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
                />
              </div>

              {/* Role filter */}
              <select
                value={roleFilter}
                onChange={(event) =>
                  setRoleFilter(event.target.value)
                }
                aria-label="Filter users by role"
                className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
              >
                <option value="ALL">All roles</option>
                <option value="PATIENT">Patients</option>
                <option value="DOCTOR">Doctors</option>
                <option value="ADMIN">Administrators</option>
              </select>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {statusMutation.isError && <p role="alert" className="mb-4 text-sm text-rose-600">{statusMutation.error?.response?.data?.detail || "Unable to update account status."}</p>}
          {usersQuery.isLoading ? <p className="py-10 text-center text-sm text-slate-500">Loading users…</p> : usersQuery.isError ? <p className="py-10 text-center text-sm text-rose-600">Unable to load users. Check your admin access and try again.</p> : users.length === 0 ? (
            <EmptyUsers
              searchTerm={searchTerm}
              roleFilter={roleFilter}
            />
          ) : (
            <UserTable users={users} onToggleStatus={(id) => statusMutation.mutate(id)} pendingId={statusMutation.variables} isPending={statusMutation.isPending} />
          )}
        </div>
      </section>

      {/* Admin guidance */}
      <section className="grid gap-6 lg:grid-cols-2">
        <InformationCard
          icon={ShieldCheck}
          title="Access management"
          description="Administrative access should follow ArovaCare's authorization model."
        >
          <InformationItem>
            Verify the purpose before changing a user's access.
          </InformationItem>

          <InformationItem>
            Avoid accessing healthcare information unless required
            for the administrative task.
          </InformationItem>

          <InformationItem>
            Review unusual account activity through the appropriate
            security and audit workflows.
          </InformationItem>
        </InformationCard>

        <InformationCard
          icon={Users}
          title="User records"
          description="User information should remain accurate and appropriately protected."
        >
          <InformationItem>
            Confirm the correct account before performing an
            administrative action.
          </InformationItem>

          <InformationItem>
            Keep account information within authorized ArovaCare
            systems.
          </InformationItem>

          <InformationItem>
            Use audit records when investigating significant account
            changes.
          </InformationItem>
        </InformationCard>
      </section>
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
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            {value}
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-400">
            {description}
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
          {createElement(icon, { size: 19 })}
        </div>
      </div>
    </section>
  );
}

function EmptyUsers({
  searchTerm,
  roleFilter,
}) {
  const isFiltered = searchTerm || roleFilter !== "ALL";

  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
        <Users size={25} strokeWidth={1.8} />
      </div>

      <h3 className="mt-5 text-base font-semibold text-slate-900">
        {isFiltered
          ? "No matching users"
          : "No users available"}
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        {isFiltered
          ? "Try changing your search term or role filter."
          : "Registered ArovaCare accounts will appear here when available."}
      </p>
    </div>
  );
}

function UserTable({ users, onToggleStatus, pendingId, isPending }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-full">
        <thead>
          <tr className="border-b border-slate-100 text-left">
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              User
            </th>

            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Role
            </th>

            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Status
            </th>

            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Created
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Access</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              className="border-b border-slate-100 last:border-b-0"
            >
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                    <UserRound size={16} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {user.name}
                    </p>

                    <p className="mt-0.5 text-xs text-slate-400">
                      {user.email}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-4 py-4">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {user.role}
                </span>
              </td>

              <td className="px-4 py-4">
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  {user.status}
                </span>
              </td>

              <td className="px-4 py-4 text-sm text-slate-500">
                {user.createdAt}
              </td>
              <td className="px-4 py-4 text-right">
                <button type="button" disabled={isPending} onClick={() => onToggleStatus(user.id)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:opacity-50">
                  {pendingId === user.id && isPending ? "Saving…" : user.is_active ? "Deactivate" : "Activate"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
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
          {createElement(icon, { size: 19 })}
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

export default AdminUsers;
