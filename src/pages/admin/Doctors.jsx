import { createElement, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  BriefcaseMedical,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileCheck2,
  FileText,
  GraduationCap,
  IndianRupee,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  UserRound,
  Users,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  getAdminVerificationDocuments,
} from "../../services/adminVerification";

const statusOptions = [
  "ALL",
  "VERIFIED",
  "PENDING",
  "REJECTED",
];

const verificationDocuments = [
  {
    title: "Medical qualification",
    description:
      "MBBS, MD, MS or equivalent qualification",
    icon: GraduationCap,
  },
  {
    title: "Medical registration",
    description:
      "Professional council registration certificate",
    icon: BadgeCheck,
  },
  {
    title: "Identity verification",
    description:
      "Government-issued identity document",
    icon: UserCheck,
  },
  {
    title: "Experience proof",
    description:
      "Hospital, clinic or professional experience",
    icon: BriefcaseMedical,
  },
];

function normalizeDocuments(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.documents)) {
    return data.documents;
  }

  return [];
}

function getDocumentStatus(status) {
  return String(status || "").toUpperCase();
}

function getDoctorVerificationStatus(documents) {
  if (!documents.length) {
    return "PENDING";
  }

  const hasRejected = documents.some(
    (document) =>
      getDocumentStatus(document.status) ===
      "REJECTED",
  );

  if (hasRejected) {
    return "REJECTED";
  }

  const requiredTypes = [
    "MEDICAL_QUALIFICATION",
    "MEDICAL_REGISTRATION",
    "IDENTITY",
  ];

  const verifiedRequired = requiredTypes.every(
    (type) =>
      documents.some(
        (document) =>
          document.document_type === type &&
          getDocumentStatus(document.status) ===
            "VERIFIED",
      ),
  );

  if (verifiedRequired) {
    return "VERIFIED";
  }

  return "PENDING";
}

function buildDoctorRecords(documents) {
  const grouped = new Map();

  documents.forEach((document) => {
    const doctorId = document?.doctor;

    if (
      doctorId === undefined ||
      doctorId === null
    ) {
      return;
    }

    const key = String(doctorId);

    if (!grouped.has(key)) {
      grouped.set(key, {
        id: doctorId,
        name:
          document?.doctor_name ||
          `Doctor #${doctorId}`,
        email: document?.doctor_email || "",
        documents: [],
      });
    }

    grouped
      .get(key)
      .documents.push(document);
  });

  return Array.from(grouped.values()).map(
    (doctor) => {
      const documentsCount =
        doctor.documents.length;

      const verifiedCount =
        doctor.documents.filter(
          (document) =>
            getDocumentStatus(
              document.status,
            ) === "VERIFIED",
        ).length;

      const pendingCount =
        doctor.documents.filter(
          (document) =>
            getDocumentStatus(
              document.status,
            ) === "PENDING",
        ).length;

      const rejectedCount =
        doctor.documents.filter(
          (document) =>
            getDocumentStatus(
              document.status,
            ) === "REJECTED",
        ).length;

      const qualification =
        doctor.documents.find(
          (document) =>
            document.document_type ===
            "MEDICAL_QUALIFICATION",
        );

      return {
        ...doctor,
        status: getDoctorVerificationStatus(
          doctor.documents,
        ),
        qualification:
          qualification?.qualification ||
          "Professional qualification",
        specialty:
          qualification?.specialization ||
          "Doctor profile",
        documentStatus:
          `${verifiedCount}/${documentsCount} verified`,
        documentsCount,
        verifiedCount,
        pendingCount,
        rejectedCount,
        revenue: "—",
      };
    },
  );
}

function buildVerificationData(documents) {
  const counts = {
    PENDING: 0,
    VERIFIED: 0,
    REJECTED: 0,
  };

  documents.forEach((document) => {
    const status = getDocumentStatus(
      document.status,
    );

    if (status in counts) {
      counts[status] += 1;
    }
  });

  return [
    {
      status: "Pending",
      count: counts.PENDING,
    },
    {
      status: "Verified",
      count: counts.VERIFIED,
    },
    {
      status: "Rejected",
      count: counts.REJECTED,
    },
  ];
}

function AdminDoctors() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["admin-verification-documents"],
    queryFn: () => getAdminVerificationDocuments(),
  });

  const documents = useMemo(
    () => normalizeDocuments(data),
    [data],
  );

  const doctors = useMemo(
    () => buildDoctorRecords(documents),
    [documents],
  );

  const verificationData = useMemo(
    () => buildVerificationData(documents),
    [documents],
  );

  const filteredDoctors = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return doctors.filter((doctor) => {
      const matchesSearch =
        !normalizedSearch ||
        doctor.name
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        doctor.email
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        doctor.specialty
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        doctor.id
          ?.toString()
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        status === "ALL" ||
        doctor.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [doctors, search, status]);

  const verifiedDoctors = doctors.filter(
    (doctor) => doctor.status === "VERIFIED",
  ).length;

  const pendingDoctors = doctors.filter(
    (doctor) => doctor.status === "PENDING",
  ).length;

  const rejectedDoctors = doctors.filter(
    (doctor) => doctor.status === "REJECTED",
  ).length;

  const summaryCards = [
    {
      label: "Doctors with submissions",
      value: doctors.length,
      note:
        "Doctors with verification documents",
      icon: Users,
      tone: "slate",
    },
    {
      label: "Verified",
      value: verifiedDoctors,
      note: "All required documents verified",
      icon: BadgeCheck,
      tone: "teal",
    },
    {
      label: "Pending review",
      value: pendingDoctors,
      note: "Verification still in progress",
      icon: Clock3,
      tone: "amber",
    },
    {
      label: "Rejected",
      value: rejectedDoctors,
      note: "Requires document correction",
      icon: XCircle,
      tone: "rose",
    },
  ];

  if (isLoading) {
    return (
      <div className="flex min-h-105 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Loader2
            size={18}
            className="animate-spin"
          />
          Loading doctor verification data...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <div className="flex items-start gap-3">
          <XCircle
            size={20}
            className="mt-0.5 text-rose-600"
          />

          <div>
            <h1 className="text-lg font-semibold text-rose-900">
              Unable to load doctor verification data
            </h1>

            <p className="mt-2 text-sm text-rose-700">
              {error?.response?.data?.detail ||
                error?.message ||
                "Unable to load verification data."}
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
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-4xl bg-slate-950 px-6 py-7 text-white shadow-[0_24px_70px_rgba(15,23,42,0.18)] sm:px-8 sm:py-9">
        <div className="absolute -right-24 -top-32 h-80 w-80 rounded-full bg-teal-500/15 blur-3xl" />

        <div className="absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative z-10">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-teal-200 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                Doctor operations
              </div>

              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Doctor verification center
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                Manage healthcare professionals,
                review verification documents, and monitor
                doctor verification activity from one secure
                workspace.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={16}
                  className={
                    isFetching
                      ? "animate-spin"
                      : ""
                  }
                />

                Refresh
              </button>

              <Link
                to="/admin/consultations"
                className="group inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:border-teal-400/30 hover:bg-white/10"
              >
                <Stethoscope size={17} />

                Clinical operations

                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SUMMARY */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <SummaryCard
            key={card.label}
            card={card}
          />
        ))}
      </section>

      {/* CHARTS */}
      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <ChartCard
          title="Doctor revenue"
          description="Revenue data is intentionally separated until the admin doctor-revenue endpoint is connected."
          icon={IndianRupee}
          action="Revenue"
        >
          <ChartEmptyState
            icon={IndianRupee}
            title="Revenue data not connected"
            description="No doctor-specific admin revenue endpoint is being assumed here. Connect the settlement/revenue API when that workflow is implemented."
          />
        </ChartCard>

        <ChartCard
          title="Document verification pipeline"
          description="Current status of submitted doctor verification documents."
          icon={ShieldCheck}
          action="Verification"
        >
          {verificationData.length > 0 ? (
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart
                data={verificationData}
                margin={{
                  top: 12,
                  right: 8,
                  left: -20,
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
                    fill: "#94a3b8",
                    fontSize: 11,
                  }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  tick={{
                    fill: "#94a3b8",
                    fontSize: 11,
                  }}
                />

                <Tooltip
                  cursor={{
                    fill: "#f8fafc",
                  }}
                  contentStyle={{
                    borderRadius: "14px",
                    border: "1px solid #e2e8f0",
                    boxShadow:
                      "0 12px 35px rgba(15, 23, 42, 0.10)",
                  }}
                />

                <Bar
                  dataKey="count"
                  fill="#0f766e"
                  radius={[
                    8,
                    8,
                    0,
                    0,
                  ]}
                  barSize={34}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ChartEmptyState
              icon={ShieldCheck}
              title="No verification documents yet"
              description="Verification activity will appear here after doctors submit documents."
            />
          )}
        </ChartCard>
      </section>

      {/* VERIFICATION WORKFLOW */}
      <section>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-600">
              Verification workflow
            </p>

            <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">
              Qualification & document checks
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Required professional documents are reviewed
              before doctor verification is completed.
            </p>
          </div>

          <Link
            to="/admin/doctor-verification"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 shadow-sm transition hover:border-teal-200 hover:text-teal-700"
          >
            <ShieldCheck
              size={14}
              className="text-teal-600"
            />
            Open verification queue
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {verificationDocuments.map(
            (document) => (
              <VerificationRequirement
                key={document.title}
                document={document}
              />
            ),
          )}
        </div>
      </section>

      {/* DOCTOR REGISTRY */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Doctor registry
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Doctors represented by submitted verification
                documents.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative sm:w-80">
                <Search
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search doctor, specialty or ID"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
                />
              </div>

              <div className="relative">
                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value)
                  }
                  className="h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-10 text-sm font-medium text-slate-700 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
                >
                  {statusOptions.map(
                    (option) => (
                      <option
                        key={option}
                        value={option}
                      >
                        {option === "ALL"
                          ? "All statuses"
                          : option.charAt(0) +
                            option
                              .slice(1)
                              .toLowerCase()}
                      </option>
                    ),
                  )}
                </select>

                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-245">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Doctor
                </th>

                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Profile
                </th>

                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Documents
                </th>

                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Verification
                </th>

                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Revenue
                </th>

                <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredDoctors.length > 0 ? (
                filteredDoctors.map(
                  (doctor) => (
                    <DoctorRow
                      key={doctor.id}
                      doctor={doctor}
                    />
                  ),
                )
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-16"
                  >
                    <EmptyDoctorState
                      hasFilters={
                        Boolean(
                          search.trim(),
                        ) ||
                        status !== "ALL"
                      }
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECURITY + OPERATIONS */}
      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="relative overflow-hidden rounded-3xl border border-teal-100 bg-linear-to-br from-teal-50 via-white to-cyan-50 p-6 sm:p-7">
          <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-teal-200/30 blur-2xl" />

          <div className="relative flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-teal-600 shadow-sm">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-950">
                Verification is a controlled action
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                Qualification documents should be reviewed
                against submitted professional information
                before a doctor receives verified status.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <SecurityTag label="Qualification" />
                <SecurityTag label="Registration" />
                <SecurityTag label="Identity" />
                <SecurityTag label="Audit trail" />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <BarChart3 size={18} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-950">
                Operations
              </h2>

              <p className="text-xs text-slate-500">
                Continue managing doctor activity.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <OperationLink
              to="/admin/appointments"
              icon={CalendarDays}
              title="Appointments"
            />

            <OperationLink
              to="/admin/consultations"
              icon={Stethoscope}
              title="Consultations"
            />

            <OperationLink
              to="/admin/audit-logs"
              icon={ShieldCheck}
              title="Audit logs"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryCard({ card }) {
  const toneStyles = {
    slate: "bg-slate-950 text-white",
    teal: "bg-teal-50 text-teal-700",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {card.label}
          </p>

          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            {card.value}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {card.note}
          </p>
        </div>

        <div
          className={[
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
            toneStyles[card.tone],
          ].join(" ")}
        >
          {createElement(card.icon, {
            size: 19,
          })}
        </div>
      </div>
    </div>
  );
}

function ChartCard({
  title,
  description,
  icon,
  action,
  children,
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white">
            {createElement(icon, {
              size: 18,
            })}
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-950">
              {title}
            </h2>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              {description}
            </p>
          </div>
        </div>

        <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          {action}
        </span>
      </div>

      <div className="mt-6 h-64">
        {children}
      </div>
    </div>
  );
}

function ChartEmptyState({
  icon,
  title,
  description,
}) {
  return (
    <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6">
      <div className="max-w-sm text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
          {createElement(icon, {
            size: 20,
          })}
        </div>

        <p className="mt-4 text-sm font-semibold text-slate-700">
          {title}
        </p>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function VerificationRequirement({
  document,
}) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg hover:shadow-teal-100/40">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition group-hover:bg-teal-600 group-hover:text-white">
          {createElement(document.icon, {
            size: 19,
          })}
        </div>

        <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          Required
        </span>
      </div>

      <h3 className="mt-5 text-sm font-semibold text-slate-900">
        {document.title}
      </h3>

      <p className="mt-1 text-xs leading-5 text-slate-500">
        {document.description}
      </p>

      <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-400">
        <FileCheck2 size={14} />
        Review through verification workflow
      </div>
    </div>
  );
}

function DoctorRow({ doctor }) {
  return (
    <tr className="border-b border-slate-100 last:border-b-0">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-teal-700">
            <UserRound size={17} />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-900">
              {doctor.name || "—"}
            </p>

            <p className="mt-0.5 text-xs text-slate-400">
              {doctor.email ||
                `Doctor #${doctor.id}`}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm text-slate-700">
          {doctor.qualification || "—"}
        </p>

        <p className="mt-0.5 text-xs text-slate-400">
          {doctor.specialty || "—"}
        </p>
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center gap-2">
          <FileText
            size={15}
            className="text-slate-400"
          />

          <div>
            <p className="text-sm font-medium text-slate-700">
              {doctor.documentsCount}
            </p>

            <p className="text-xs text-slate-400">
              {doctor.documentStatus}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <VerificationBadge
          status={doctor.status}
        />
      </td>

      <td className="px-5 py-4">
        <p className="text-sm font-medium text-slate-500">
          Not connected
        </p>

        <p className="mt-0.5 text-[11px] text-slate-400">
          Admin doctor-revenue endpoint not connected
        </p>
      </td>

      <td className="px-5 py-4 text-right">
        <Link
          to="/admin/doctor-verification"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
        >
          Review
          <ArrowRight size={14} />
        </Link>
      </td>
    </tr>
  );
}

function VerificationBadge({ status }) {
  const normalized = String(
    status || "",
  ).toUpperCase();

  const styles = {
    VERIFIED:
      "bg-emerald-50 text-emerald-700",
    PENDING:
      "bg-amber-50 text-amber-700",
    REJECTED:
      "bg-rose-50 text-rose-700",
  };

  const icons = {
    VERIFIED: CheckCircle2,
    PENDING: Clock3,
    REJECTED: XCircle,
  };

  const Icon = icons[normalized];

  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        styles[normalized] ||
          "bg-slate-100 text-slate-600",
      ].join(" ")}
    >
      {Icon
        ? createElement(Icon, {
            size: 13,
          })
        : null}

      {normalized || "UNKNOWN"}
    </span>
  );
}

function EmptyDoctorState({
  hasFilters,
}) {
  return (
    <div className="mx-auto max-w-md text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        {hasFilters ? (
          <Search size={22} />
        ) : (
          <UserRound size={22} />
        )}
      </div>

      <h3 className="mt-4 text-sm font-semibold text-slate-800">
        {hasFilters
          ? "No doctors match your filters"
          : "No doctor submissions yet"}
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {hasFilters
          ? "Try another search term or verification status."
          : "Doctors will appear here after they submit verification documents."}
      </p>
    </div>
  );
}

function SecurityTag({ label }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-100 bg-white/80 px-2.5 py-1.5 text-[11px] font-semibold text-teal-700">
      <CheckCircle2 size={12} />
      {label}
    </span>
  );
}

function OperationLink({
  to,
  icon,
  title,
}) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-3 transition hover:border-teal-100 hover:bg-teal-50/50"
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-500 group-hover:bg-white group-hover:text-teal-600">
        {createElement(icon, {
          size: 16,
        })}
      </div>

      <span className="flex-1 text-sm font-medium text-slate-700">
        {title}
      </span>

      <ArrowRight
        size={15}
        className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-600"
      />
    </Link>
  );
}

export default AdminDoctors;