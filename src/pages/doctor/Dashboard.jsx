import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  IndianRupee,
  Loader2,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { getDoctorProfile } from "../../services/doctorProfile";
import { getDoctorAppointments } from "../../services/doctorAppointments";
import { getDoctorConsultations } from "../../services/doctorConsultations";
import {
  getDoctorEarnings,
  getDoctorPayments,
} from "../../services/doctorRevenue";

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

function extractApiError(error) {
  const data = error?.response?.data;

  if (!data) {
    return error?.message || "Something went wrong.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (typeof data.error === "string") {
    return data.error;
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  const firstValue = Object.values(data).find((value) => {
    if (Array.isArray(value)) {
      return value.length > 0;
    }

    return typeof value === "string" && value.trim();
  });

  if (Array.isArray(firstValue)) {
    return String(firstValue[0]);
  }

  if (typeof firstValue === "string") {
    return firstValue;
  }

  return "Unable to load dashboard data.";
}

function getDateTime(appointment) {
  if (!appointment?.appointment_date) {
    return null;
  }

  const date = String(appointment.appointment_date);

  if (appointment.appointment_time) {
    const combined = new Date(
      `${date}T${String(appointment.appointment_time)}`,
    );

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

function getPatientKey(item) {
  if (item?.patient !== undefined && item?.patient !== null) {
    return `patient-${item.patient}`;
  }

  if (item?.patient_email) {
    return `email-${item.patient_email}`;
  }

  if (item?.patient_name) {
    return `name-${item.patient_name}`;
  }

  return null;
}

function getPatientName(item) {
  return (
    item?.patient_name ||
    item?.patient_full_name ||
    item?.patient_email ||
    (item?.patient !== undefined && item?.patient !== null
      ? `Patient #${item.patient}`
      : "Patient")
  );
}

function getAmount(...values) {
  for (const value of values) {
    if (
      value !== undefined &&
      value !== null &&
      value !== "" &&
      Number.isFinite(Number(value))
    ) {
      return Number(value);
    }
  }

  return 0;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(getAmount(value));
}

function getStatus(status) {
  return String(status || "").toUpperCase();
}

function isSuccessfulPayment(payment) {
  const status = getStatus(
    payment?.status ||
      payment?.payment_status ||
      payment?.transaction_status,
  );

  return (
    status === "SUCCESS" ||
    status === "PAID" ||
    status === "COMPLETED"
  );
}

function getPaymentAmount(payment) {
  return getAmount(
    payment?.amount,
    payment?.paid_amount,
    payment?.payment_amount,
    payment?.doctor_amount,
    payment?.net_amount,
    payment?.total_amount,
  );
}

function getEarningAmount(earning) {
  return getAmount(
    earning?.amount,
    earning?.earning,
    earning?.earned_amount,
    earning?.net_amount,
    earning?.total_amount,
  );
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) {
    return "Good morning";
  }

  if (hour < 17) {
    return "Good afternoon";
  }

  return "Good evening";
}

function isSameDay(date, target = new Date()) {
  return (
    date &&
    date.getFullYear() === target.getFullYear() &&
    date.getMonth() === target.getMonth() &&
    date.getDate() === target.getDate()
  );
}

function getMonthLabel(date) {
  return date.toLocaleDateString("en-IN", {
    month: "short",
  });
}

function buildRevenueData(earnings, payments) {
  const source =
    earnings.length > 0
      ? earnings.map((earning) => ({
          date:
            earning?.created_at ||
            earning?.earning_date ||
            earning?.updated_at,
          amount: getEarningAmount(earning),
        }))
      : payments
          .filter(isSuccessfulPayment)
          .map((payment) => ({
            date:
              payment?.created_at ||
              payment?.paid_at ||
              payment?.payment_date ||
              payment?.updated_at,
            amount: getPaymentAmount(payment),
          }));

  const grouped = new Map();

  source.forEach((item) => {
    if (!item.date) {
      return;
    }

    const date = new Date(item.date);

    if (Number.isNaN(date.getTime())) {
      return;
    }

    const key = `${date.getFullYear()}-${date.getMonth()}`;

    const existing = grouped.get(key);

    if (existing) {
      existing.amount += item.amount;
      return;
    }

    grouped.set(key, {
      key,
      month: getMonthLabel(date),
      amount: item.amount,
    });
  });

  return Array.from(grouped.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(-6)
    .map((item) => ({
      month: item.month,
      amount: item.amount,
    }));
}

function buildAppointmentActivity(appointments) {
  const counts = {
    PENDING: 0,
    ACCEPTED: 0,
    COMPLETED: 0,
    REJECTED: 0,
    CANCELLED: 0,
  };

  appointments.forEach((appointment) => {
    const status = getStatus(appointment?.status);

    if (status in counts) {
      counts[status] += 1;
    }
  });

  return counts;
}

function StatusBadge({ status }) {
  const normalized = getStatus(status);

  const config = {
    PENDING: {
      label: "Pending",
      className:
        "bg-amber-50 text-amber-700 border-amber-200",
    },
    ACCEPTED: {
      label: "Accepted",
      className:
        "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    COMPLETED: {
      label: "Completed",
      className:
        "bg-blue-50 text-blue-700 border-blue-200",
    },
    CANCELLED: {
      label: "Cancelled",
      className:
        "bg-slate-100 text-slate-600 border-slate-200",
    },
    REJECTED: {
      label: "Rejected",
      className:
        "bg-rose-50 text-rose-700 border-rose-200",
    },
  }[normalized] || {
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

function SummaryCard({
  label,
  value,
  helper,
  icon,
  iconClassName,
}) {
  const Icon = icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-3 truncate text-2xl font-semibold text-slate-900">
            {value}
          </p>

          <p className="mt-2 text-xs text-slate-400">
            {helper}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
        >
          <Icon size={19} />
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ title, description, action }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>

      {action}
    </div>
  );
}

export default function DoctorDashboard() {
  const results = useQueries({
    queries: [
      {
        queryKey: ["doctor-profile"],
        queryFn: getDoctorProfile,
      },
      {
        queryKey: ["doctor-appointments"],
        queryFn: getDoctorAppointments,
      },
      {
        queryKey: ["doctor-consultations"],
        queryFn: getDoctorConsultations,
      },
      {
        queryKey: ["doctor-earnings"],
        queryFn: getDoctorEarnings,
      },
      {
        queryKey: ["doctor-payments"],
        queryFn: getDoctorPayments,
      },
    ],
  });

  const [
    profileQuery,
    appointmentsQuery,
    consultationsQuery,
    earningsQuery,
    paymentsQuery,
  ] = results;

  const isLoading = results.some(
    (query) => query.isLoading,
  );

  const firstError = results.find(
    (query) => query.isError,
  );

  const profile = profileQuery.data;

  const appointments = useMemo(
    () =>
      normalizeList(appointmentsQuery.data, [
        "appointments",
      ]),
    [appointmentsQuery.data],
  );

  const consultations = useMemo(
    () =>
      normalizeList(consultationsQuery.data, [
        "consultations",
      ]),
    [consultationsQuery.data],
  );

  const earnings = useMemo(
    () =>
      normalizeList(earningsQuery.data, [
        "earnings",
      ]),
    [earningsQuery.data],
  );

  const payments = useMemo(
    () =>
      normalizeList(paymentsQuery.data, [
        "payments",
      ]),
    [paymentsQuery.data],
  );

  const todayAppointments = useMemo(() => {
    return appointments.filter((appointment) =>
      isSameDay(getDateTime(appointment)),
    );
  }, [appointments]);

  const upcomingAppointments = useMemo(() => {
    const now = new Date();

    return [...appointments]
      .filter((appointment) => {
        const date = getDateTime(appointment);

        if (!date || date < now) {
          return false;
        }

        const status = getStatus(appointment?.status);

        return (
          status !== "CANCELLED" &&
          status !== "REJECTED" &&
          status !== "COMPLETED"
        );
      })
      .sort(
        (a, b) =>
          (getDateTime(a)?.getTime() || 0) -
          (getDateTime(b)?.getTime() || 0),
      )
      .slice(0, 5);
  }, [appointments]);

  const uniquePatients = useMemo(() => {
    const keys = new Set();

    appointments.forEach((appointment) => {
      const key = getPatientKey(appointment);

      if (key) {
        keys.add(key);
      }
    });

    return keys.size;
  }, [appointments]);

  const revenue = useMemo(() => {
    if (earnings.length > 0) {
      return earnings.reduce(
        (total, earning) =>
          total + getEarningAmount(earning),
        0,
      );
    }

    return payments
      .filter(isSuccessfulPayment)
      .reduce(
        (total, payment) =>
          total + getPaymentAmount(payment),
        0,
      );
  }, [earnings, payments]);

  const revenueData = useMemo(
    () => buildRevenueData(earnings, payments),
    [earnings, payments],
  );

  const appointmentActivity = useMemo(
    () => buildAppointmentActivity(appointments),
    [appointments],
  );

  const verificationStatus =
    profile?.verification_status || "PENDING";

  const verificationLabel =
    getStatus(verificationStatus) === "VERIFIED"
      ? "Verified"
      : getStatus(verificationStatus) === "REJECTED"
        ? "Rejected"
        : "Pending";

  if (isLoading) {
    return (
      <div className="flex min-h-130 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Loader2
            size={18}
            className="animate-spin"
          />
          Loading doctor dashboard...
        </div>
      </div>
    );
  }

  if (firstError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold text-rose-900">
              Dashboard data could not be loaded
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-rose-700">
              {extractApiError(firstError.error)}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              results.forEach((query) =>
                query.refetch(),
              )
            }
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-200 transition hover:bg-rose-100"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-lg sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-teal-300">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
              Doctor Workspace
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {getGreeting()},{" "}
                {profile?.full_name || "Doctor"}
              </h1>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-800 bg-teal-950 px-3 py-1.5 text-xs font-medium text-teal-300">
                <BadgeCheck size={14} />
                {verificationLabel}
              </span>
            </div>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Manage your appointments, patient care,
              consultations, prescriptions and earnings from
              one secure workspace.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/doctor/appointments"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-3 text-sm font-medium text-slate-950 transition hover:bg-teal-400"
              >
                <CalendarDays size={17} />
                View appointments
              </Link>

              <Link
                to="/doctor/settings"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                <UserRound size={17} />
                View profile
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-950 text-teal-300">
                <Stethoscope size={22} />
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Professional profile
                </p>

                <p className="mt-1 text-lg font-semibold text-white">
                  {profile?.full_name || "Doctor profile"}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-800 pt-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-400">
                  Verification
                </span>
                <Link to="/doctor/verification">
                  Manage documents
                  <ArrowUpRight size={15} />
                </Link>
                <VerificationStatus
                  status={verificationStatus}
                />
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full ${
                    getStatus(verificationStatus) ===
                    "VERIFIED"
                      ? "w-full bg-emerald-500"
                      : getStatus(verificationStatus) ===
                          "REJECTED"
                        ? "w-full bg-rose-500"
                        : "w-1/2 bg-amber-400"
                  }`}
                />
              </div>

              <p className="mt-3 text-xs leading-5 text-slate-500">
                Verification status is displayed from the
                doctor profile API.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Today's appointments"
          value={todayAppointments.length}
          helper={
            todayAppointments.length > 0
              ? "Appointments scheduled today"
              : "No appointments today"
          }
          icon={CalendarDays}
          iconClassName="bg-teal-50 text-teal-600"
        />

        <SummaryCard
          label="Total patients"
          value={uniquePatients}
          helper="Unique patients from appointment records"
          icon={Users}
          iconClassName="bg-blue-50 text-blue-600"
        />

        <SummaryCard
          label="Consultations"
          value={consultations.length}
          helper="Consultation records"
          icon={MessageSquareText}
          iconClassName="bg-violet-50 text-violet-600"
        />

        <SummaryCard
          label="Total revenue"
          value={formatCurrency(revenue)}
          helper="From earnings or successful payments"
          icon={WalletCards}
          iconClassName="bg-emerald-50 text-emerald-600"
        />
      </section>

      {/* Revenue + Activity */}
      <section className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <SectionHeader
            title="Revenue overview"
            description="Revenue activity calculated from available earnings or successful payment records."
            action={
              <Link
                to="/doctor/revenue"
                className="inline-flex items-center gap-1 text-sm font-medium text-teal-600 hover:text-teal-700"
              >
                View revenue
                <ArrowUpRight size={15} />
              </Link>
            }
          />

          <div className="mt-6 h-72">
            {revenueData.length === 0 ? (
              <EmptyPanel
                icon={IndianRupee}
                title="No revenue records yet"
                description="Revenue data will appear once the backend contains earnings or successful payments."
              />
            ) : (
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <LineChart
                  data={revenueData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) =>
                      `₹${value}`
                    }
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(value),
                      "Revenue",
                    ]}
                  />

                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#0f766e"
                    strokeWidth={3}
                    dot={{
                      r: 4,
                    }}
                    activeDot={{
                      r: 6,
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <SectionHeader
            title="Appointment activity"
            description="Current appointment distribution."
            action={
              <Link
                to="/doctor/appointments"
                className="inline-flex items-center gap-1 text-sm font-medium text-teal-600 hover:text-teal-700"
              >
                View all
                <ArrowUpRight size={15} />
              </Link>
            }
          />

          <div className="mt-6 space-y-3">
            <ActivityRow
              label="Pending"
              value={appointmentActivity.PENDING}
              icon={Clock3}
              className="text-amber-600 bg-amber-50"
            />

            <ActivityRow
              label="Accepted"
              value={appointmentActivity.ACCEPTED}
              icon={CheckCircle2}
              className="text-emerald-600 bg-emerald-50"
            />

            <ActivityRow
              label="Completed"
              value={appointmentActivity.COMPLETED}
              icon={CheckCircle2}
              className="text-blue-600 bg-blue-50"
            />

            <ActivityRow
              label="Rejected"
              value={appointmentActivity.REJECTED}
              icon={FileText}
              className="text-rose-600 bg-rose-50"
            />

            <ActivityRow
              label="Cancelled"
              value={appointmentActivity.CANCELLED}
              icon={RefreshCw}
              className="text-slate-600 bg-slate-100"
            />
          </div>
        </div>
      </section>

      {/* Verification */}
      <section className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <SectionHeader
            title="Professional verification"
            description="Professional information currently available through the doctor profile API."
            action={
              <Link
                to="/doctor/settings"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Manage profile
                <ArrowUpRight size={15} />
              </Link>
            }
          />

          <div className="mt-5 space-y-3">
            <VerificationRow
              icon={FileText}
              title="Medical qualification"
              value={
                profile?.qualification ||
                "Not provided"
              }
              status={verificationStatus}
            />

            <VerificationRow
              icon={ShieldCheck}
              title="Medical registration"
              value={
                profile?.medical_registration_number ||
                "Not provided"
              }
              status={verificationStatus}
            />

            <VerificationRow
              icon={Stethoscope}
              title="Specialization"
              value={
                profile?.specialization ||
                "Not provided"
              }
              status={verificationStatus}
            />

            <VerificationRow
              icon={Building2Icon}
              title="Hospital / Clinic"
              value={
                profile?.hospital_or_clinic ||
                "Not provided"
              }
              status={verificationStatus}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <SectionHeader
            title="Verification summary"
            description="Current verification state."
          />

          <div className="mt-8 flex justify-center">
            <div className="flex h-44 w-44 items-center justify-center rounded-full border-14 border-slate-100">
              <div className="text-center">
                {getStatus(verificationStatus) ===
                "VERIFIED" ? (
                  <BadgeCheck
                    className="mx-auto text-emerald-500"
                    size={28}
                  />
                ) : (
                  <ShieldCheck
                    className="mx-auto text-amber-500"
                    size={28}
                  />
                )}

                <p className="mt-2 text-xl font-semibold text-slate-900">
                  {verificationLabel}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Doctor profile status
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 space-y-2">
            <InfoRow
              label="Qualification"
              value={
                profile?.qualification
                  ? "Provided"
                  : "Not provided"
              }
            />

            <InfoRow
              label="Registration"
              value={
                profile?.medical_registration_number
                  ? "Provided"
                  : "Not provided"
              }
            />

            <InfoRow
              label="Specialization"
              value={
                profile?.specialization ||
                "Not provided"
              }
            />
          </div>
        </div>
      </section>

      {/* Upcoming */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <SectionHeader
          title="Upcoming appointments"
          description="Your next scheduled patient appointments."
          action={
            <Link
              to="/doctor/appointments"
              className="text-sm font-medium text-teal-600 hover:text-teal-700"
            >
              View all
            </Link>
          }
        />

        <div className="mt-5">
          {upcomingAppointments.length === 0 ? (
            <EmptyPanel
              icon={CalendarDays}
              title="No upcoming appointments"
              description="Future appointments will appear here when they are available."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {upcomingAppointments.map(
                (appointment) => (
                  <div
                    key={appointment.id}
                    className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                          <UserRound size={17} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {getPatientName(
                              appointment,
                            )}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {appointment?.reason ||
                              "Consultation"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 sm:justify-end">
                      <div className="text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {formatDate(appointment)}
                        </div>

                        <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                          <Clock3 size={14} />
                          {formatTime(appointment)}
                        </div>
                      </div>

                      <StatusBadge
                        status={appointment?.status}
                      />
                    </div>
                  </div>
                ),
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function VerificationStatus({ status }) {
  const normalized = getStatus(status);

  if (normalized === "VERIFIED") {
    return (
      <span className="text-sm font-medium text-emerald-400">
        Verified
      </span>
    );
  }

  if (normalized === "REJECTED") {
    return (
      <span className="text-sm font-medium text-rose-400">
        Rejected
      </span>
    );
  }

  return (
    <span className="text-sm font-medium text-amber-400">
      Pending
    </span>
  );
}

function VerificationRow({
  icon,
  title,
  value,
  status,
}) {
  const Icon = icon;

  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-600 shadow-sm">
        <Icon size={17} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-slate-900">
          {title}
        </p>

        <p className="mt-1 truncate text-xs text-slate-500">
          {value}
        </p>
      </div>

      <StatusBadge status={status} />
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3">
      <span className="text-sm text-slate-500">
        {label}
      </span>

      <span className="text-sm font-medium text-slate-800">
        {value}
      </span>
    </div>
  );
}

function ActivityRow({
  label,
  value,
  icon,
  className,
}) {
  const Icon = icon;

  return (
    <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${className}`}
        >
          <Icon size={16} />
        </div>

        <span className="text-sm font-medium text-slate-700">
          {label}
        </span>
      </div>

      <span className="text-sm font-semibold text-slate-900">
        {value}
      </span>
    </div>
  );
}

function EmptyPanel({
  icon,
  title,
  description,
}) {
  const Icon = icon;

  return (
    <div className="flex h-full min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
        <Icon size={19} />
      </div>

      <p className="mt-3 text-sm font-semibold text-slate-700">
        {title}
      </p>

      <p className="mt-1 max-w-md text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}

function Building2Icon(props) {
  return <Building2Fallback {...props} />;
}

function Building2Fallback({ size = 18, ...props }) {
  return (
    <svg
      {...props}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 21h18" />
      <path d="M5 21V5l7-3v19" />
      <path d="M19 21V9l-7-3" />
      <path d="M9 9h1" />
      <path d="M9 13h1" />
      <path d="M9 17h1" />
      <path d="M15 13h1" />
      <path d="M15 17h1" />
    </svg>
  );
}