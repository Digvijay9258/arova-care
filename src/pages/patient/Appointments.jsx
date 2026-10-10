import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  Search,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  cancelPatientAppointment,
  getPatientAppointments,
} from "../../services/appointments";
import { getPatientPayments } from "../../services/payments";

const STATUS_OPTIONS = [
  { value: "ALL", label: "All appointments" },
  { value: "PENDING", label: "Pending" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "COMPLETED", label: "Completed" },
];

function normalizeList(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
}

function formatDate(dateValue) {
  if (!dateValue) {
    return "—";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatTime(timeValue) {
  if (!timeValue) {
    return "—";
  }

  const date = new Date(`1970-01-01T${timeValue}`);

  if (Number.isNaN(date.getTime())) {
    return timeValue;
  }

  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getStatusLabel(status) {
  switch (status) {
    case "PENDING":
      return "Pending";
    case "ACCEPTED":
      return "Accepted";
    case "REJECTED":
      return "Rejected";
    case "CANCELLED":
      return "Cancelled";
    case "COMPLETED":
      return "Completed";
    default:
      return status || "Unknown";
  }
}

function AppointmentStatus({ status }) {
  let Icon = Clock3;
  let className = "bg-amber-50 text-amber-700 border-amber-200";

  if (status === "ACCEPTED") {
    Icon = CheckCircle2;
    className =
      "bg-emerald-50 text-emerald-700 border-emerald-200";
  }

  if (status === "COMPLETED") {
    Icon = CheckCircle2;
    className = "bg-blue-50 text-blue-700 border-blue-200";
  }

  if (status === "REJECTED") {
    Icon = XCircle;
    className = "bg-red-50 text-red-700 border-red-200";
  }

  if (status === "CANCELLED") {
    Icon = XCircle;
    className = "bg-slate-100 text-slate-600 border-slate-200";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${className}`}
    >
      <Icon size={13} />
      {getStatusLabel(status)}
    </span>
  );
}

function PaymentStatus({ payment }) {
  if (!payment) {
    return null;
  }

  if (payment.status === "SUCCESS") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 size={13} />
        Payment successful
      </span>
    );
  }

  if (payment.status === "PENDING") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
        <Clock3 size={13} />
        Payment pending
      </span>
    );
  }

  if (payment.status === "FAILED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
        <XCircle size={13} />
        Payment failed
      </span>
    );
  }

  if (payment.status === "REFUNDED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
        <CreditCard size={13} />
        Payment refunded
      </span>
    );
  }

  if (payment.status === "CANCELLED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
        <XCircle size={13} />
        Payment cancelled
      </span>
    );
  }

  return null;
}

function extractErrorMessage(error) {
  const data = error?.response?.data;

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  if (typeof data?.error === "string") {
    return data.error;
  }

  if (typeof data === "string") {
    return data;
  }

  if (data && typeof data === "object") {
    const firstValue = Object.values(data)[0];

    if (Array.isArray(firstValue) && firstValue.length > 0) {
      return String(firstValue[0]);
    }

    if (typeof firstValue === "string") {
      return firstValue;
    }
  }

  return "Something went wrong. Please try again.";
}

function SummaryCard({ icon, label, value }) {
  const Icon = icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-600">
          <Icon size={18} />
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-1 text-xl font-bold text-slate-900">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

function AppointmentCard({
  appointment,
  payment,
  onCancel,
  cancellingId,
}) {
  const canCancel =
    appointment.status === "PENDING" ||
    appointment.status === "ACCEPTED";

  const canPay =
    appointment.status === "ACCEPTED" &&
    (!payment ||
      payment.status === "FAILED" ||
      payment.status === "CANCELLED");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <AppointmentStatus status={appointment.status} />
            <PaymentStatus payment={payment} />
          </div>

          <div className="mt-4 flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CalendarDays size={20} />
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-slate-900">
                Doctor consultation
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {appointment.doctor_email || "Doctor information unavailable"}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-500">
                Appointment date
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatDate(appointment.appointment_date)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-500">
                Appointment time
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatTime(appointment.appointment_time)}
              </p>
            </div>
          </div>

          {appointment.reason && (
            <div className="mt-4">
              <p className="text-xs font-medium text-slate-500">
                Reason
              </p>

              <p className="mt-1 text-sm leading-6 text-slate-700">
                {appointment.reason}
              </p>
            </div>
          )}

          {payment?.status === "PENDING" && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
              <p className="text-sm font-medium text-amber-800">
                Payment is being processed.
              </p>

              <p className="mt-1 text-xs leading-5 text-amber-700">
                Open the payment details page to check the latest
                transaction status.
              </p>
            </div>
          )}

          {!payment && appointment.status === "PENDING" && (
            <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-3">
              <p className="text-sm font-medium text-blue-800">
                Payment becomes available after the doctor accepts
                this appointment.
              </p>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-2 lg:w-44">
          {payment && (
            <Link
              to={`/patient/payments/${payment.id}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <CreditCard size={16} />
              Payment details
            </Link>
          )}

          {canPay && (
            <Link
              to={`/patient/payment/${appointment.id}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <CreditCard size={16} />
              {payment ? "Retry payment" : "Pay consultation"}
            </Link>
          )}

          {canCancel && (
            <button
              type="button"
              onClick={() => onCancel(appointment)}
              disabled={cancellingId === appointment.id}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {cancellingId === appointment.id ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <XCircle size={16} />
              )}

              Cancel appointment
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Appointments() {
  const location = useLocation();

  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState("");

  const loadData = async (showLoader = true) => {
    if (showLoader) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    setError("");

    try {
      const [appointmentData, paymentData] = await Promise.all([
        getPatientAppointments(),
        getPatientPayments(),
      ]);

      setAppointments(normalizeList(appointmentData));
      setPayments(normalizeList(paymentData));
    } catch (requestError) {
      const message = extractErrorMessage(requestError);

      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (location.state?.message) {
      toast.success(location.state.message);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const paymentByAppointment = useMemo(() => {
    const map = new Map();

    payments.forEach((payment) => {
      if (payment.appointment !== null && payment.appointment !== undefined) {
        map.set(String(payment.appointment), payment);
      }
    });

    return map;
  }, [payments]);

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return appointments.filter((appointment) => {
      if (
        status !== "ALL" &&
        appointment.status !== status
      ) {
        return false;
      }

      if (!query) {
        return true;
      }

      const searchableText = [
        appointment.id,
        appointment.doctor_email,
        appointment.reason,
        appointment.notes,
        appointment.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [appointments, search, status]);

  const summary = useMemo(() => {
    return {
      total: appointments.length,
      pending: appointments.filter(
        (item) => item.status === "PENDING",
      ).length,
      accepted: appointments.filter(
        (item) => item.status === "ACCEPTED",
      ).length,
      completed: appointments.filter(
        (item) => item.status === "COMPLETED",
      ).length,
    };
  }, [appointments]);

  const handleCancel = async (appointment) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?",
    );

    if (!confirmed) {
      return;
    }

    setCancellingId(appointment.id);

    try {
      await cancelPatientAppointment(appointment.id);

      toast.success("Appointment cancelled successfully.");

      await loadData(false);
    } catch (requestError) {
      toast.error(extractErrorMessage(requestError));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-600">
            Care scheduling
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Appointments
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Manage your appointments and track consultation payment
            status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadData(false)}
          disabled={isRefreshing || isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={isRefreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={CalendarDays}
          label="Total"
          value={summary.total}
        />

        <SummaryCard
          icon={Clock3}
          label="Pending"
          value={summary.pending}
        />

        <SummaryCard
          icon={CheckCircle2}
          label="Accepted"
          value={summary.accepted}
        />

        <SummaryCard
          icon={CheckCircle2}
          label="Completed"
          value={summary.completed}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search appointments..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          >
            {STATUS_OPTIONS.map((option) => (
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

      {isLoading ? (
        <div className="flex min-h-70 items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
            <Loader2 size={20} className="animate-spin" />
            Loading appointments...
          </div>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <div className="flex gap-3">
            <AlertCircle
              size={20}
              className="mt-0.5 shrink-0 text-red-600"
            />

            <div>
              <h2 className="font-semibold text-red-800">
                Unable to load appointments
              </h2>

              <p className="mt-1 text-sm leading-6 text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={() => loadData()}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <CalendarDays
            size={26}
            className="mx-auto text-slate-400"
          />

          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No appointments yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Book an appointment with a verified doctor to see it
            here.
          </p>

          <Link
            to="/patient/doctors"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Find a doctor
          </Link>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <Search
            size={25}
            className="mx-auto text-slate-400"
          />

          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No matching appointments
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Try changing your search or status filter.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatus("ALL");
            }}
            className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              payment={paymentByAppointment.get(
                String(appointment.id),
              )}
              onCancel={handleCancel}
              cancellingId={cancellingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Appointments;