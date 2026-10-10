import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  FileHeart,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link } from "react-router-dom";

import { getPatientTimeline } from "../../services/patients";

const quickActions = [
  {
    icon: <CalendarDays size={21} />,
    title: "Appointments",
    description: "View and manage your appointments.",
    href: "/patient/appointments",
  },
  {
    icon: <FileHeart size={21} />,
    title: "Medical Records",
    description: "Access your healthcare records.",
    href: "/patient/medical-records",
  },
  {
    icon: <Stethoscope size={21} />,
    title: "Find a Doctor",
    description: "Explore available doctors.",
    href: "/patient/doctors",
  },
  {
    icon: <ShieldCheck size={21} />,
    title: "Emergency Card",
    description: "View your emergency medical card.",
    href: "/patient/emergency-card",
  },
];

function StatCard({ icon, label, value, description, loading }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          {icon}
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
          Live
        </span>
      </div>

      <p className="mt-5 text-sm font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
        {loading ? "…" : value}
      </p>

      <p className="mt-2 text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}

function ActivityEmptyState({ title = "No activity data yet" }) {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
        <Activity size={22} />
      </div>

      <h3 className="mt-4 text-sm font-semibold text-slate-900">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
        Your activity chart will appear here when appointment and
        healthcare activity data is available.
      </p>
    </div>
  );
}

function DashboardErrorState({ onRetry }) {
  return (
    <section className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-red-900">
            Unable to load your healthcare activity
          </h2>

          <p className="mt-1 text-sm leading-6 text-red-700">
            We could not retrieve your patient timeline. Please try
            again.
          </p>
        </div>

        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          Try again
        </button>
      </div>
    </section>
  );
}

function QuickAction({ icon, title, description, href }) {
  return (
    <Link
      to={href}
      className="group rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition group-hover:bg-emerald-50 group-hover:text-emerald-700">
          {icon}
        </div>

        <ChevronRight
          size={18}
          className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600"
        />
      </div>

      <h3 className="mt-5 font-semibold text-slate-950">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {description}
      </p>
    </Link>
  );
}

function ChartCard({ title, description, children }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-slate-950">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>

      <div className="mt-6 h-64">{children}</div>
    </div>
  );
}

function formatMonth(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function getMonthKey(value) {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}`;
}
function buildMonthlyData(events, typeFilter, dataKey) {
  const grouped = new Map();

  events
    .filter((event) => typeFilter.includes(event.type))
    .forEach((event) => {
      const key = getMonthKey(event.datetime);

      if (!key) {
        return;
      }

      const existing = grouped.get(key);

      if (existing) {
        existing[dataKey] += 1;
        return;
      }

      grouped.set(key, {
        key,
        month: formatMonth(event.datetime),
        [dataKey]: 1,
      });
    });

  return Array.from(grouped.values()).sort((a, b) =>
    a.key.localeCompare(b.key),
  ).map((item) => ({
    month: item.month,
    [dataKey]: item[dataKey],
  }));
}
function getUpcomingAppointment(events) {
  const now = new Date();

  return events
    .filter((event) => event.type === "APPOINTMENT")
    .filter((event) => {
      if (!event.datetime) {
        return false;
      }

      const appointmentDate = new Date(event.datetime);

      return (
        !Number.isNaN(appointmentDate.getTime()) &&
        appointmentDate >= now
      );
    })
    .sort(
      (a, b) =>
        new Date(a.datetime).getTime() -
        new Date(b.datetime).getTime(),
    )[0];
}

function formatAppointmentDate(event) {
  if (!event?.datetime) {
    return null;
  }

  const date = new Date(event.datetime);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatAppointmentTime(event) {
  if (!event?.datetime) {
    return null;
  }

  const date = new Date(event.datetime);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function PatientDashboard() {
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTimeline = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getPatientTimeline();

      setTimeline(
        Array.isArray(data?.timeline)
          ? data.timeline
          : [],
      );
    } catch (requestError) {
      console.error(
        "ArovaCare patient timeline error:",
        requestError,
      );

      setTimeline([]);
      setError(
        "Unable to load your healthcare activity.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTimeline();
  }, []);

  const upcomingAppointment = useMemo(
    () => getUpcomingAppointment(timeline),
    [timeline],
  );

  const appointmentTrend = useMemo(
    () =>
      buildMonthlyData(
        timeline,
        ["APPOINTMENT"],
        "appointments",
      ),
    [timeline],
  );

  const careActivity = useMemo(
    () =>
      buildMonthlyData(
        timeline,
        ["CONSULTATION", "PRESCRIPTION", "MEDICAL_RECORD"],
        "activity",
      ),
    [timeline],
  );

  const appointmentCount = timeline.filter(
    (event) => event.type === "APPOINTMENT",
  ).length;

  const consultationCount = timeline.filter(
    (event) => event.type === "CONSULTATION",
  ).length;

  const medicalRecordCount = timeline.filter(
    (event) => event.type === "MEDICAL_RECORD",
  ).length;

  return (
    <div className="min-h-full bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Header */}
        <section className="rounded-4xl bg-slate-950 p-6 text-white shadow-xl sm:p-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300">
                <HeartPulse size={15} />
                Patient Workspace
              </div>

              <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                Your healthcare, organized.
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                Manage appointments, medical records, prescriptions,
                consultations, and your privacy controls from one place.
              </p>
            </div>

            <Link
              to="/patient/appointments"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
            >
              View appointments
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {error && (
          <DashboardErrorState onRetry={loadTimeline} />
        )}

        {/* Stats */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={<CalendarDays size={21} />}
            label="Appointments"
            value={appointmentCount}
            description="Appointments recorded in your healthcare timeline."
            loading={loading}
          />

          <StatCard
            icon={<Stethoscope size={21} />}
            label="Consultations"
            value={consultationCount}
            description="Consultation activity recorded for your account."
            loading={loading}
          />

          <StatCard
            icon={<FileHeart size={21} />}
            label="Medical records"
            value={medicalRecordCount}
            description="Medical records available in your timeline."
            loading={loading}
          />

          <StatCard
            icon={<ShieldCheck size={21} />}
            label="Security status"
            value="Protected"
            description="Your dashboard is protected by your authenticated session."
            loading={false}
          />
        </section>

        {/* Charts */}
        <section className="mt-6 grid gap-6 xl:grid-cols-2">
          <ChartCard
            title="Appointment activity"
            description="Appointment activity over time."
          >
            {loading ? (
              <div className="flex h-full items-center justify-center rounded-2xl bg-slate-50">
                <p className="text-sm text-slate-500">
                  Loading appointment activity…
                </p>
              </div>
            ) : appointmentTrend.length === 0 ? (
              <ActivityEmptyState />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={appointmentTrend}>
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="month" />

                  <YAxis allowDecimals={false} />

                  <Tooltip />

                  <Area
                    type="monotone"
                    dataKey="appointments"
                    strokeWidth={2}
                    fillOpacity={0.12}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </ChartCard>

          <ChartCard
            title="Care activity"
            description="Consultation and healthcare activity over time."
          >
            {loading ? (
              <div className="flex h-full items-center justify-center rounded-2xl bg-slate-50">
                <p className="text-sm text-slate-500">
                  Loading care activity…
                </p>
              </div>
            ) : careActivity.length === 0 ? (
              <ActivityEmptyState />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={careActivity}>
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="month" />

                  <YAxis allowDecimals={false} />

                  <Tooltip />

                  <Area
                    type="monotone"
                    dataKey="activity"
                    strokeWidth={2}
                    fillOpacity={0.12}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </section>

        {/* Upcoming appointment */}
        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Clock3
                  size={18}
                  className="text-emerald-700"
                />

                <h2 className="font-semibold text-slate-950">
                  Upcoming appointment
                </h2>
              </div>

              {loading ? (
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Loading your appointment information…
                </p>
              ) : upcomingAppointment ? (
                <div className="mt-3 space-y-1">
                  <p className="text-sm font-semibold text-slate-800">
                    {formatAppointmentDate(
                      upcomingAppointment,
                    )}
                  </p>

                  <p className="text-sm text-slate-500">
                    {formatAppointmentTime(
                      upcomingAppointment,
                    )}
                    {upcomingAppointment.doctor
                      ? ` · ${upcomingAppointment.doctor}`
                      : ""}
                  </p>

                  {upcomingAppointment.description && (
                    <p className="pt-1 text-xs leading-5 text-slate-500">
                      {upcomingAppointment.description}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Your next appointment will appear here once
                  appointment data is available.
                </p>
              )}
            </div>

            <Link
              to="/patient/appointments"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Manage appointments
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* Quick actions */}
        <section className="mt-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">
              Quick access
            </p>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
              Your healthcare tools
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Jump directly to the most important parts of your patient
              workspace.
            </p>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {quickActions.map((action) => (
              <QuickAction
                key={action.title}
                icon={action.icon}
                title={action.title}
                description={action.description}
                href={action.href}
              />
            ))}
          </div>
        </section>

        {/* Privacy */}
        <section className="mt-6 rounded-3xl border border-emerald-100 bg-emerald-50 p-6 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-950">
                  Your information stays under your control
                </h2>

                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
                  Review consent, access, security activity, and emergency
                  access through your account security controls.
                </p>
              </div>
            </div>

            <Link
              to="/patient/settings"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Open settings
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}