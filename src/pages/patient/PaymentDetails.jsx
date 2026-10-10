import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { getPatientPayment } from "../../services/payments";

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    icon: Clock3,
  },
  SUCCESS: {
    label: "Successful",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    icon: CheckCircle2,
  },
  FAILED: {
    label: "Failed",
    className: "bg-red-50 text-red-700 ring-red-200",
    icon: XCircle,
  },
  REFUNDED: {
    label: "Refunded",
    className: "bg-blue-50 text-blue-700 ring-blue-200",
    icon: CreditCard,
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-600 ring-slate-200",
    icon: XCircle,
  },
};

function formatCurrency(amount, currency = "INR") {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return "Amount unavailable";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDateTime(value) {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDate(date) {
  if (!date) {
    return "Not available";
  }

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(time) {
  if (!time) {
    return "Not available";
  }

  const [hours, minutes] = time.split(":");

  if (hours === undefined || minutes === undefined) {
    return time;
  }

  const date = new Date();

  date.setHours(
    Number(hours),
    Number(minutes),
    0,
    0,
  );

  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getErrorMessage(error, fallback) {
  const data = error?.response?.data;

  if (!data) {
    return fallback;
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

  const firstFieldError = Object.values(data)
    .flat()
    .find((value) => typeof value === "string");

  return firstFieldError || fallback;
}

function StatusBadge({ status }) {
  const config =
    STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${config.className}`}
    >
      <Icon size={14} />
      {config.label}
    </span>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {icon && <IconRenderer icon={icon} />}
        {label}
      </div>

      <p className="mt-2 wrap-break-word text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  );
}

function IconRenderer({ icon }) {
  const Icon = icon;

  return <Icon size={15} />;
}

function PaymentDetails() {
  const { paymentId } = useParams();

  const [payment, setPayment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadPayment = async () => {
      try {
        setIsLoading(true);
        setError("");

        const data = await getPatientPayment(paymentId);

        if (isMounted) {
          setPayment(data);
        }
      } catch (requestError) {
        if (!isMounted) {
          return;
        }

        setError(
          getErrorMessage(
            requestError,
            "Unable to load payment details.",
          ),
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadPayment();

    return () => {
      isMounted = false;
    };
  }, [paymentId]);

  if (isLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Loader2
            size={20}
            className="animate-spin"
          />
          Loading payment details...
        </div>
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="space-y-5">
        <Link
          to="/patient/payments"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to payments
        </Link>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <div className="flex gap-3">
            <AlertCircle
              size={21}
              className="mt-0.5 shrink-0 text-red-600"
            />

            <div>
              <h2 className="font-semibold text-red-900">
                Unable to load payment
              </h2>

              <p className="mt-1 text-sm text-red-700">
                {error || "Payment not found."}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

 const STATUS_CONFIG = {
  PENDING: {
    label: "Payment pending",
    className: "...",
  },
  SUCCESS: {
    label: "Payment successful",
    className: "...",
  },
  FAILED: {
    label: "Payment failed",
    className: "...",
  },
  REFUNDED: {
    label: "Refunded",
    className: "...",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "...",
  },
};
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/patient/payments"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Back to payments
      </Link>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Payment details
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View the details and verification status of your payment.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">
              Payment amount
            </p>

            <p className="mt-1 text-3xl font-bold text-slate-900">
              {formatCurrency(
                payment.amount,
                payment.currency,
              )}
            </p>
          </div>

          <StatusBadge status={payment.status} />
        </div>

        {payment.status === "SUCCESS" && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2
              size={18}
              className="mt-0.5 shrink-0"
            />

            <div>
              <p className="font-semibold">
                Payment successful
              </p>

              <p className="mt-1">
                Your payment has been verified by ArovaCare.
              </p>
            </div>
          </div>
        )}

        {payment.status === "FAILED" && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
            <XCircle
              size={18}
              className="mt-0.5 shrink-0"
            />

            <div>
              <p className="font-semibold">
                Payment failed
              </p>

              {payment.failure_reason && (
                <p className="mt-1">
                  {payment.failure_reason}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <CalendarDays size={19} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Appointment
              </h2>

              <p className="text-sm text-slate-500">
                Consultation information
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <InfoRow
              icon={CalendarDays}
              label="Date"
              value={formatDate(
                payment.appointment_date,
              )}
            />

            <InfoRow
              icon={Clock3}
              label="Time"
              value={formatTime(
                payment.appointment_time,
              )}
            />

            <InfoRow
              icon={FileText}
              label="Appointment ID"
              value={
                payment.appointment ??
                "Not available"
              }
            />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <CreditCard size={19} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Payment information
              </h2>

              <p className="text-sm text-slate-500">
                Gateway and transaction details
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <InfoRow
              icon={CreditCard}
              label="Gateway"
              value={payment.gateway || "Not available"}
            />

            <InfoRow
              icon={ShieldCheck}
              label="Currency"
              value={payment.currency || "INR"}
            />

            <InfoRow
              icon={CreditCard}
              label="Gateway order"
              value={
                payment.gateway_order_id ||
                "Not available"
              }
            />

            <InfoRow
              icon={CheckCircle2}
              label="Gateway payment"
              value={
                payment.gateway_payment_id ||
                "Not available"
              }
            />
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900">
          Payment breakdown
        </h2>

        <div className="mt-5 divide-y divide-slate-100">
          <AmountRow
            label="Consultation amount"
            amount={payment.amount}
            currency={payment.currency}
          />

          <AmountRow
            label="Platform fee"
            amount={payment.platform_fee}
            currency={payment.currency}
          />

          <AmountRow
            label="Doctor amount"
            amount={payment.doctor_amount}
            currency={payment.currency}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900">
          Timestamps
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <InfoRow
            icon={Clock3}
            label="Created"
            value={formatDateTime(
              payment.created_at,
            )}
          />

          <InfoRow
            icon={CheckCircle2}
            label="Paid"
            value={formatDateTime(
              payment.paid_at,
            )}
          />

          <InfoRow
            icon={Clock3}
            label="Updated"
            value={formatDateTime(
              payment.updated_at,
            )}
          />
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/patient/payments"
          className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Payment history
        </Link>

        <Link
          to="/patient/appointments"
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Appointments
        </Link>
      </div>
    </div>
  );
}

function AmountRow({ label, amount, currency }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm text-slate-600">
        {label}
      </span>

      <span className="text-sm font-semibold text-slate-900">
        {formatCurrency(amount, currency || "INR")}
      </span>
    </div>
  );
}

export default PaymentDetails;