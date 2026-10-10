import { createElement } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAdminSecurityOverview } from "../../services/admin";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

function AdminSecurity() {
  const overviewQuery = useQuery({
    queryKey: ["admin", "security-overview"],
    queryFn: getAdminSecurityOverview,
  });
  const securityItems = [
    {
      title: "JWT Authentication",
      description:
        "API requests are protected using token-based authentication.",
      status: "Configured",
      icon: KeyRound,
    },
    {
      title: "Role-Based Access",
      description:
        "Patient, doctor, and admin permissions are separated.",
      status: "Configured",
      icon: UserCheck,
    },
    {
      title: "Audit Logging",
      description:
        "Important platform actions can be recorded for security monitoring.",
      status: "Configured",
      icon: Activity,
    },
    {
      title: "Access Control",
      description:
        "Medical record access is controlled through explicit permissions.",
      status: "Configured",
      icon: LockKeyhole,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
          <ShieldCheck size={14} />
          Platform security
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Security
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Review the security controls protecting the ArovaCare platform,
          accounts, and healthcare data.
        </p>
      </section>

      {/* Overall status */}
      {overviewQuery.isError ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Live security metrics are unavailable. Check your admin access and try again.</p>
      ) : overviewQuery.data ? (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SecurityMetric label="Active sessions" value={overviewQuery.data.sessions?.active ?? 0} />
          <SecurityMetric label="Total sessions" value={overviewQuery.data.sessions?.total ?? 0} />
          <SecurityMetric label="Unread alerts" value={overviewQuery.data.alerts?.unread ?? 0} />
          <SecurityMetric label="Audit events today" value={overviewQuery.data.audit?.today ?? 0} />
        </section>
      ) : null}

      {/* Overall status */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <h2 className="text-base font-semibold text-emerald-900">
              Security controls configured
            </h2>

            <p className="mt-1 text-sm leading-6 text-emerald-800">
              Core authentication, authorization, access-control, and audit
              foundations are configured in the current application.
            </p>
          </div>
        </div>
      </section>

      {/* Security controls */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-950">
            Security controls
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Current security features available in the platform.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {securityItems.map((item) => (
            <SecurityCard
              key={item.title}
              title={item.title}
              description={item.description}
              status={item.status}
              icon={item.icon}
            />
          ))}
        </div>
      </section>

      {/* Security principles */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <LockKeyhole size={19} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-950">
              Security principles
            </h2>

            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                Use least-privilege access for every user role.
              </li>

              <li className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                Keep medical information protected from unauthorized access.
              </li>

              <li className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                Record important security-sensitive platform actions.
              </li>

              <li className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                Never expose passwords, JWT secrets, or sensitive credentials
                through the administration interface.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Security warning */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600">
            <AlertTriangle size={19} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-amber-900">
              Production security checklist
            </h2>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              Before production deployment, verify HTTPS, secure environment
              variables, production database configuration, CORS policy,
              rate limiting, backup strategy, monitoring, and secret
              management.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SecurityMetric({ label, value }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">{value}</p></div>;
}

function SecurityCard({
  title,
  description,
  status,
  icon,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          {icon && createElement(icon, { size: 19 })}
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={13} />
          {status}
        </span>
      </div>

      <h3 className="mt-5 text-sm font-semibold text-slate-950">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default AdminSecurity;
