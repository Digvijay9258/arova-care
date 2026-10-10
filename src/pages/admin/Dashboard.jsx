import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileCheck2,
  FileText,
  IndianRupee,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  Users,
  WalletCards,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  getAdminVerificationDocuments,
} from "../../services/adminVerification";
import { getAdminSettlements } from "../../services/admin";

function normalizeList(data, keys = []) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  for (const key of keys) {
    if (Array.isArray(data?.[key])) {
      return data[key];
    }
  }

  return [];
}

function getErrorMessage(error) {
  const data = error?.response?.data;

  if (typeof data === "string") {
    return data;
  }

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  if (typeof data?.error === "string") {
    return data.error;
  }

  if (typeof data?.message === "string") {
    return data.message;
  }

  if (data && typeof data === "object") {
    for (const value of Object.values(data)) {
      if (Array.isArray(value) && value.length > 0) {
        return String(value[0]);
      }

      if (
        typeof value === "string" &&
        value.trim()
      ) {
        return value;
      }
    }
  }

  return (
    error?.message ||
    "Unable to load this information."
  );
}

function getStatus(value) {
  return String(value || "UNKNOWN").toUpperCase();
}

function getDocumentTypeLabel(document) {
  const labels = {
    MEDICAL_QUALIFICATION: "Medical qualification",
    MEDICAL_REGISTRATION: "Medical registration",
    IDENTITY: "Identity verification",
    SUPPORTING: "Supporting document",
  };

  return (
    document?.document_type_display ||
    labels[document?.document_type] ||
    document?.document_type ||
    "Verification document"
  );
}

function getDoctorName(document) {
  return (
    document?.doctor_name ||
    (document?.doctor !== undefined &&
    document?.doctor !== null
      ? `Doctor #${document.doctor}`
      : "Doctor")
  );
}

function getDoctorKey(document) {
  if (
    document?.doctor !== undefined &&
    document?.doctor !== null
  ) {
    return String(document.doctor);
  }

  if (document?.doctor_email) {
    return document.doctor_email.toLowerCase();
  }

  return null;
}

function getDoctorVerificationStatus(documents) {
  if (
    documents.some(
      (document) =>
        getStatus(document.status) === "REJECTED",
    )
  ) {
    return "REJECTED";
  }

  const requiredTypes = [
    "MEDICAL_QUALIFICATION",
    "MEDICAL_REGISTRATION",
    "IDENTITY",
  ];

  const allRequiredVerified = requiredTypes.every(
    (type) =>
      documents.some(
        (document) =>
          document.document_type === type &&
          getStatus(document.status) === "VERIFIED",
      ),
  );

  return allRequiredVerified
    ? "VERIFIED"
    : "PENDING";
}
function getAmount(item) {
  const candidates = [
    item?.amount,
    item?.settlement_amount,
    item?.net_amount,
    item?.total_amount,
    item?.requested_amount,
    item?.paid_amount,
  ];

  for (const value of candidates) {
    if (value === undefined || value === null || value === "") {
      continue;
    }

    const amount = Number(value);

    if (Number.isFinite(amount)) {
      return amount;
    }
  }

  return null;
}

function formatCurrency(value) {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    !Number.isFinite(Number(value))
  ) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function formatDate(value) {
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

function getDateValue(item) {
  return (
    item?.submitted_at ||
    item?.created_at ||
    item?.processed_at ||
    item?.settlement_date ||
    item?.updated_at ||
    null
  );
}

function getSettlementStatus(settlement) {
  return getStatus(
    settlement?.status || settlement?.settlement_status || ""
  );
}


function getStatusStyle(status) {
  const styles = {
    PENDING:
      "border-amber-200 bg-amber-50 text-amber-700",
    VERIFIED:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
    SUCCESS:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
    PAID:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
    COMPLETED:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
    APPROVED:
      "border-blue-200 bg-blue-50 text-blue-700",
    REJECTED:
      "border-rose-200 bg-rose-50 text-rose-700",
    FAILED:
      "border-rose-200 bg-rose-50 text-rose-700",
    CANCELLED:
      "border-slate-200 bg-slate-100 text-slate-600",
  };

  return (
    styles[status] ||
    "border-slate-200 bg-slate-100 text-slate-600"
  );
}

function StatusBadge({ status }) {
  const normalized = getStatus(status);

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusStyle(normalized)}`}
    >
      {normalized.charAt(0) +
        normalized.slice(1).toLowerCase()}
    </span>
  );
}

function SummaryCard({
  title,
  value,
  description,
  icon,
  tone,
  to,
}) {
  const Icon = icon;

  const tones = {
    teal: "bg-teal-50 text-teal-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    emerald: "bg-emerald-50 text-emerald-700",
  };

  const content = (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <p className="mt-3 truncate text-2xl font-semibold tracking-tight text-slate-950">
          {value}
        </p>

        <p className="mt-2 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>

      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone] || tones.teal}`}
      >
        <Icon size={20} />
      </div>
    </div>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {content}
    </div>
  );
}

function SectionHeader({
  title,
  description,
  to,
  linkLabel = "View all",
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h2 className="text-base font-semibold text-slate-950">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>

      {to && (
        <Link
          to={to}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-teal-700 transition hover:text-teal-800"
        >
          {linkLabel}
          <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

function ErrorPanel({ title, error, onRetry, retrying }) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
      <div className="flex items-start gap-3">
        <XCircle
          size={20}
          className="mt-0.5 shrink-0 text-rose-600"
        />

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-rose-900">
            {title}
          </h3>

          <p className="mt-1 text-sm leading-6 text-rose-700">
            {getErrorMessage(error)}
          </p>

          <button
            type="button"
            onClick={onRetry}
            disabled={retrying}
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
          >
            <RefreshCw
              size={15}
              className={
                retrying ? "animate-spin" : ""
              }
            />
            Retry
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
  action,
}) {
  const Icon = icon;

  return (
    <div className="flex min-h-52 flex-col items-center justify-center px-5 py-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
        <Icon size={21} />
      </div>

      <h3 className="mt-4 text-sm font-semibold text-slate-800">
        {title}
      </h3>

      <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
        {description}
      </p>

      {action && (
        <div className="mt-4">
          {action}
        </div>
      )}
    </div>
  );
}

function getVerificationChartData(documents) {
  const counts = {
    PENDING: 0,
    VERIFIED: 0,
    REJECTED: 0,
  };

  documents.forEach((document) => {
    const status = getStatus(document?.status);

    if (status in counts) {
      counts[status] += 1;
    }
  });

  return [
    {
      status: "Pending",
      count: counts.PENDING,
      fill: "#d97706",
    },
    {
      status: "Verified",
      count: counts.VERIFIED,
      fill: "#0f766e",
    },
    {
      status: "Rejected",
      count: counts.REJECTED,
      fill: "#e11d48",
    },
  ];
}

function buildDoctorSummary(documents) {
  const grouped = new Map();

  documents.forEach((document) => {
    const key = getDoctorKey(document);

    if (!key) {
      return;
    }

    if (!grouped.has(key)) {
      grouped.set(key, []);
    }

    grouped.get(key).push(document);
  });

  const doctorGroups = Array.from(grouped.values());

  return {
    total: doctorGroups.length,

    verified: doctorGroups.filter(
      (items) =>
        getDoctorVerificationStatus(items) ===
        "VERIFIED",
    ).length,

    pending: doctorGroups.filter(
      (items) =>
        getDoctorVerificationStatus(items) ===
        "PENDING",
    ).length,

    rejected: doctorGroups.filter(
      (items) =>
        getDoctorVerificationStatus(items) ===
        "REJECTED",
    ).length,
  };
}

function RecentDocumentRow({ document }) {
  return (
    <div className="flex flex-col gap-3 border-b border-slate-100 py-4 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          <FileText size={18} />
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">
            {getDocumentTypeLabel(document)}
          </p>

          <p className="mt-1 truncate text-xs text-slate-500">
            {getDoctorName(document)}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {formatDate(document?.submitted_at)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:justify-end">
        <StatusBadge status={document?.status} />

        <Link
          to="/admin/doctor-verification"
          aria-label="Review verification document"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
        >
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}

function SettlementRow({ settlement }) {
  const amount = getAmount(settlement);

  const identifier =
    settlement?.id ??
    settlement?.settlement_id ??
    "—";

  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-b-0 last:pb-0">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
          <WalletCards size={18} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">
            Settlement #{identifier}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {formatDate(getDateValue(settlement))}
          </p>

          <div className="mt-2">
            <StatusBadge
              status={getSettlementStatus(settlement)}
            />
          </div>
        </div>
      </div>

      <p className="shrink-0 text-sm font-semibold text-slate-900">
        {formatCurrency(amount)}
      </p>
    </div>
  );
}

export default function AdminDashboard() {
  const verificationQuery = useQuery({
    queryKey: ["admin-verification-documents"],
    queryFn: () => getAdminVerificationDocuments(),
  });

  const settlementsQuery = useQuery({
    queryKey: ["admin-settlements"],
    queryFn: () => getAdminSettlements(),
  });

  const documents = useMemo(
    () =>
      normalizeList(
        verificationQuery.data,
        ["documents"],
      ),
    [verificationQuery.data],
  );

  const settlements = useMemo(
    () =>
      normalizeList(
        settlementsQuery.data,
        ["settlements"],
      ),
    [settlementsQuery.data],
  );

  const doctorSummary = useMemo(
    () => buildDoctorSummary(documents),
    [documents],
  );

  const verificationChart = useMemo(
    () => getVerificationChartData(documents),
    [documents],
  );

  const recentDocuments = useMemo(
    () =>
      [...documents]
        .sort((a, b) => {
          const first = new Date(
            a?.submitted_at || 0,
          ).getTime();

          const second = new Date(
            b?.submitted_at || 0,
          ).getTime();

          return second - first;
        })
        .slice(0, 5),
    [documents],
  );

  const recentSettlements = useMemo(
    () =>
      [...settlements]
        .sort((a, b) => {
          const first = new Date(
            getDateValue(a) || 0,
          ).getTime();

          const second = new Date(
            getDateValue(b) || 0,
          ).getTime();

          return second - first;
        })
        .slice(0, 5),
    [settlements],
  );

  const settlementAmounts = useMemo(
    () =>
      settlements
        .map((settlement) => getAmount(settlement))
        .filter((amount) => amount !== null),
    [settlements],
  );

  const settlementTotal =
    settlementAmounts.length > 0
      ? settlementAmounts.reduce(
          (total, amount) => total + amount,
          0,
        )
      : null;

  const isRefreshing =
    verificationQuery.isFetching ||
    settlementsQuery.isFetching;

  const refreshAll = () => {
    verificationQuery.refetch();
    settlementsQuery.refetch();
  };

  return (
    <div className="space-y-7">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-7 text-white shadow-lg sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-teal-500/15 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-36 left-1/3 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-teal-200">
              <ShieldCheck size={14} />
              ArovaCare administration
            </div>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
              Admin Dashboard
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-300 sm:text-base">
              Monitor doctor verification, submitted
              documents and settlement activity from
              the information currently available through
              your backend APIs.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshAll}
            disabled={isRefreshing}
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={
                isRefreshing
                  ? "animate-spin"
                  : ""
              }
            />
            Refresh data
          </button>
        </div>
      </section>

      {/* ERROR WARNINGS - INDEPENDENT PER API */}
      {verificationQuery.isError && (
        <ErrorPanel
          title="Doctor verification data unavailable"
          error={verificationQuery.error}
          onRetry={() => verificationQuery.refetch()}
          retrying={verificationQuery.isFetching}
        />
      )}

      {settlementsQuery.isError && (
        <ErrorPanel
          title="Settlement data unavailable"
          error={settlementsQuery.error}
          onRetry={() => settlementsQuery.refetch()}
          retrying={settlementsQuery.isFetching}
        />
      )}

      {/* SUMMARY */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Doctors with submissions"
          value={
            verificationQuery.isLoading
              ? "..."
              : verificationQuery.isError
                ? "—"
                : doctorSummary.total
          }
          description="Unique doctors represented in verification documents"
          icon={Users}
          tone="teal"
          to="/admin/doctor-verification"
        />

        <SummaryCard
          title="Pending documents"
          value={
            verificationQuery.isLoading
              ? "..."
              : verificationQuery.isError
                ? "—"
                : documents.filter(
                    (document) =>
                      getStatus(document.status) ===
                      "PENDING",
                  ).length
          }
          description="Documents awaiting review"
          icon={Clock3}
          tone="amber"
          to="/admin/doctor-verification"
        />

        <SummaryCard
          title="Verified documents"
          value={
            verificationQuery.isLoading
              ? "..."
              : verificationQuery.isError
                ? "—"
                : documents.filter(
                    (document) =>
                      getStatus(document.status) ===
                      "VERIFIED",
                  ).length
          }
          description="Documents approved by the review process"
          icon={BadgeCheck}
          tone="emerald"
          to="/admin/doctor-verification"
        />

        <SummaryCard
          title="Settlement records"
          value={
            settlementsQuery.isLoading
              ? "..."
              : settlementsQuery.isError
                ? "—"
                : settlements.length
          }
          description="Records returned by the admin settlements API"
          icon={WalletCards}
          tone="blue"
          to="/admin/payments"
        />
      </section>

      {/* CHART + SETTLEMENT SUMMARY */}
      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Document verification pipeline"
            description="Actual document counts grouped by current review status."
            to="/admin/doctor-verification"
            linkLabel="Review queue"
          />

          <div className="mt-6 h-72">
            {verificationQuery.isLoading ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                <Loader2
                  size={18}
                  className="mr-2 animate-spin"
                />
                Loading verification data...
              </div>
            ) : verificationQuery.isError ? (
              <EmptyState
                icon={ShieldCheck}
                title="Verification chart unavailable"
                description="Retry the verification request to load the chart."
              />
            ) : documents.length === 0 ? (
              <EmptyState
                icon={FileCheck2}
                title="No submitted documents"
                description="The chart will populate when doctors submit verification documents."
              />
            ) : (
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={verificationChart}
                  margin={{
                    top: 8,
                    right: 8,
                    left: -18,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#e2e8f0"
                    strokeDasharray="4 4"
                  />

                  <XAxis
                    dataKey="status"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#64748b",
                      fontSize: 12,
                    }}
                  />

                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#64748b",
                      fontSize: 12,
                    }}
                  />

                  <Tooltip
                    formatter={(value) => [
                      value,
                      "Documents",
                    ]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      boxShadow:
                        "0 12px 35px rgba(15,23,42,0.08)",
                    }}
                  />

                  <Bar
                    dataKey="count"
                    radius={[8, 8, 0, 0]}
                    barSize={42}
                  >
                    {verificationChart.map(
                      (item) => (
                        <Cell
                          key={item.status}
                          fill={item.fill}
                        />
                      ),
                    )}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Settlement overview"
            description="Summary of available admin settlement records."
            to="/admin/payments"
            linkLabel="Open payments"
          />

          {settlementsQuery.isLoading ? (
            <div className="flex min-h-56 items-center justify-center text-sm text-slate-500">
              <Loader2
                size={18}
                className="mr-2 animate-spin"
              />
              Loading settlements...
            </div>
          ) : settlementsQuery.isError ? (
            <EmptyState
              icon={WalletCards}
              title="Settlement data unavailable"
              description="Use Retry above to load settlement records."
            />
          ) : (
            <div className="mt-6">
              <div className="rounded-2xl bg-slate-950 p-5 text-white">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <IndianRupee size={16} />
                  Amount represented by available records
                </div>

                <p className="mt-3 text-3xl font-semibold tracking-tight">
                  {formatCurrency(settlementTotal)}
                </p>

                <p className="mt-2 text-xs leading-5 text-slate-400">
                  This is the sum of available settlement
                  amount fields, not a claim of total platform
                  revenue or completed payouts.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">
                    Settlement records
                  </p>

                  <p className="mt-2 text-xl font-semibold text-slate-900">
                    {settlements.length}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">
                    Pending records
                  </p>

                  <p className="mt-2 text-xl font-semibold text-slate-900">
                    {
                      settlements.filter((item) =>
                        [
                          "PENDING",
                          "PROCESSING",
                          "CREATED",
                        ].includes(
                          getSettlementStatus(item),
                        ),
                      ).length
                    }
                  </p>
                </div>
              </div>

              <Link
                to="/admin/payments"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
              >
                <WalletCards size={16} />
                View settlement records
                <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* RECENT DOCUMENTS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Recent verification submissions"
          description="Latest documents returned by the verification API."
          to="/admin/doctor-verification"
          linkLabel="View all documents"
        />

        {verificationQuery.isLoading ? (
          <div className="flex min-h-36 items-center justify-center text-sm text-slate-500">
            <Loader2
              size={18}
              className="mr-2 animate-spin"
            />
            Loading submissions...
          </div>
        ) : verificationQuery.isError ? (
          <div className="mt-5">
            <EmptyState
              icon={FileText}
              title="Submissions unavailable"
              description="The verification API did not return data."
            />
          </div>
        ) : recentDocuments.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No document submissions yet"
            description="Documents will appear here after doctors upload them."
            action={
              <Link
                to="/admin/doctor-verification"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Open verification queue
                <ArrowRight size={15} />
              </Link>
            }
          />
        ) : (
          <div className="mt-4">
            {recentDocuments.map((document) => (
              <RecentDocumentRow
                key={document.id}
                document={document}
              />
            ))}
          </div>
        )}
      </section>

      {/* RECENT SETTLEMENTS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Recent settlements"
          description="Latest settlement entries returned by the backend."
          to="/admin/payments"
          linkLabel="View payments"
        />

        {settlementsQuery.isLoading ? (
          <div className="flex min-h-36 items-center justify-center text-sm text-slate-500">
            <Loader2
              size={18}
              className="mr-2 animate-spin"
            />
            Loading settlements...
          </div>
        ) : settlementsQuery.isError ? (
          <EmptyState
            icon={WalletCards}
            title="Settlement records unavailable"
            description="Retry the settlement API request to load this section."
          />
        ) : recentSettlements.length === 0 ? (
          <EmptyState
            icon={WalletCards}
            title="No settlement records"
            description="Settlement entries will appear here when the backend returns them."
          />
        ) : (
          <div className="mt-4">
            {recentSettlements.map((settlement, index) => (
              <SettlementRow
                key={
                  settlement?.id ??
                  settlement?.settlement_id ??
                  `settlement-${index}`
                }
                settlement={settlement}
              />
            ))}
          </div>
        )}
      </section>

      {/* SHORTCUTS */}
      <section>
        <h2 className="text-base font-semibold text-slate-950">
          Admin shortcuts
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Navigate to the existing administration modules.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Shortcut
            to="/admin/users"
            icon={Users}
            title="Users"
            description="Manage user accounts"
          />

          <Shortcut
            to="/admin/doctors"
            icon={Stethoscope}
            title="Doctors"
            description="View doctor registry"
          />

          <Shortcut
            to="/admin/appointments"
            icon={CalendarDays}
            title="Appointments"
            description="Monitor appointments"
          />

          <Shortcut
            to="/admin/audit-logs"
            icon={Activity}
            title="Audit logs"
            description="Review recorded activity"
          />
        </div>
      </section>
    </div>
  );
}

function Shortcut({
  to,
  icon,
  title,
  description,
}) {
  const Icon = icon;

  return (
    <Link
      to={to}
      className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-teal-200 hover:bg-teal-50/30"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition group-hover:bg-teal-50 group-hover:text-teal-700">
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900">
          {title}
        </p>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>

      <ArrowRight
        size={15}
        className="mt-1 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-700"
      />
    </Link>
  );
}
