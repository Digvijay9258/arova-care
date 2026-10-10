import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  RefreshCw,
  ReceiptText,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { getPatientPayments } from "../../services/payment";

const STATUS_CONFIG = {
  CREATED: {
    label: "Created",
    className: "bg-slate-100 text-slate-700",
    icon: Clock3,
  },
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700",
    icon: Clock3,
  },
  SUCCESS: {
    label: "Paid",
    className: "bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
  PAID: {
    label: "Paid",
    className: "bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
  FAILED: {
    label: "Failed",
    className: "bg-red-50 text-red-700",
    icon: XCircle,
  },
  REFUNDED: {
    label: "Refunded",
    className: "bg-blue-50 text-blue-700",
    icon: RefreshCw,
  },
};

function PatientPayments() {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPayments = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await getPatientPayments();

      const paymentList = Array.isArray(response)
        ? response
        : Array.isArray(response?.results)
          ? response.results
          : [];

      setPayments(paymentList);
    } catch (requestError) {
      console.error(
        "ArovaCare payments loading error:",
        requestError,
      );

      setPayments([]);

      const message = extractApiError(
        requestError,
        "We could not load your payment history.",
      );

      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const summary = useMemo(() => {
    let paid = 0;
    let pending = 0;
    let failed = 0;
    let totalPaid = 0;

    payments.forEach((payment) => {
      const status = String(
        payment?.status || "",
      ).toUpperCase();

      const amount = Number(
        payment?.amount || 0,
      );

      if (
        status === "SUCCESS" ||
        status === "PAID"
      ) {
        paid += 1;
        totalPaid += Number.isFinite(amount)
          ? amount
          : 0;
      } else if (status === "PENDING") {
        pending += 1;
      } else if (status === "FAILED") {
        failed += 1;
      }
    });

    return {
      paid,
      pending,
      failed,
      totalPaid,
    };
  }, [payments]);

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}

      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-teal-600">
            Patient portal
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Payments
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Review your healthcare payment history and securely
            access individual payment details.
          </p>
        </div>

        <Link
          to="/patient/appointments"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <CalendarDays size={17} />
          Appointments
        </Link>
      </section>

      {/* Summary */}

      {!isLoading && !error && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            label="Total payments"
            value={payments.length}
            icon={ReceiptText}
          />

          <SummaryCard
            label="Successful"
            value={summary.paid}
            icon={CheckCircle2}
          />

          <SummaryCard
            label="Pending"
            value={summary.pending}
            icon={Clock3}
          />

          <SummaryCard
            label="Total paid"
            value={formatCurrency(
              summary.totalPaid,
            )}
            icon={CreditCard}
          />
        </section>
      )}

      {/* Main */}

      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-semibold text-slate-950">
            Payment history
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Payments returned by your ArovaCare account.
          </p>
        </div>

        <div className="p-6">
          {isLoading ? (
            <PaymentListLoading />
          ) : error ? (
            <PaymentError
              message={error}
              onRetry={loadPayments}
            />
          ) : payments.length === 0 ? (
            <EmptyPayments />
          ) : (
            <div className="space-y-3">
              {payments.map((payment) => (
                <PaymentRow
                  key={payment.id}
                  payment={payment}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/* ========================================================= */
/* SUMMARY CARD */
/* ========================================================= */

function SummaryCard({
  label,
  value,
  icon,
}) {
  const Icon = icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-5 text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-xl font-bold text-slate-950">
        {value}
      </p>
    </div>
  );
}

/* ========================================================= */
/* PAYMENT ROW */
/* ========================================================= */

function PaymentRow({
  payment,
}) {
  const status = String(
    payment?.status || "PENDING",
  ).toUpperCase();

  const config =
    STATUS_CONFIG[status] ||
    STATUS_CONFIG.PENDING;

  const StatusIcon = config.icon;

  const amount = Number(
    payment?.amount || 0,
  );

  const appointmentId =
    payment?.appointment ||
    payment?.appointment_id;

  return (
    <div className="rounded-2xl border border-slate-200 p-4 transition hover:border-slate-300 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
            <CreditCard size={19} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-slate-900">
                Healthcare consultation
              </h3>

              <span
                className={[
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  config.className,
                ].join(" ")}
              >
                <StatusIcon size={12} />
                {config.label}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              {appointmentId ? (
                <span>
                  Appointment #{appointmentId}
                </span>
              ) : null}

              {payment?.created_at ? (
                <span>
                  {formatDateTime(
                    payment.created_at,
                  )}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-5 lg:justify-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Amount
            </p>

            <p className="mt-1 text-base font-bold text-slate-950">
              {formatCurrency(amount)}
            </p>
          </div>

          {payment?.id ? (
            <Link
              to={`/patient/payments/${payment.id}`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Details
              <ArrowRight size={14} />
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ========================================================= */
/* LOADING */
/* ========================================================= */

function PaymentListLoading() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map(
        (_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-slate-200 p-5"
          >
            <div className="flex items-center gap-4">
              <div className="h-11 w-11 rounded-xl bg-slate-100" />

              <div className="flex-1">
                <div className="h-4 w-48 rounded bg-slate-100" />

                <div className="mt-2 h-3 w-32 rounded bg-slate-100" />
              </div>

              <div className="h-8 w-24 rounded bg-slate-100" />
            </div>
          </div>
        ),
      )}
    </div>
  );
}

/* ========================================================= */
/* ERROR */
/* ========================================================= */

function PaymentError({
  message,
  onRetry,
}) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-red-200 bg-red-50/40 px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-red-500 shadow-sm">
        <RefreshCw size={21} />
      </div>

      <h3 className="mt-4 font-semibold text-slate-900">
        Payments could not be loaded
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
      >
        <RefreshCw size={15} />
        Try again
      </button>
    </div>
  );
}

/* ========================================================= */
/* EMPTY */
/* ========================================================= */

function EmptyPayments() {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
        <ReceiptText size={24} />
      </div>

      <h3 className="mt-5 font-semibold text-slate-900">
        No payments yet
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        Completed and pending healthcare payments will appear here
        once you make a payment through ArovaCare.
      </p>
    </div>
  );
}

/* ========================================================= */
/* HELPERS */
/* ========================================================= */

function extractApiError(
  requestError,
  fallback,
) {
  const data = requestError?.response?.data;

  if (!data) {
    return fallback;
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return String(data.detail);
  }

  if (data.error) {
    return String(data.error);
  }

  if (data.message) {
    return String(data.message);
  }

  for (const [
    field,
    value,
  ] of Object.entries(data)) {
    if (
      Array.isArray(value) &&
      value.length
    ) {
      return String(value[0]);
    }

    if (typeof value === "string") {
      return `${field}: ${value}`;
    }
  }

  return fallback;
}

function formatCurrency(amount) {
  return `₹${Number(amount).toLocaleString(
    "en-IN",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  )}`;
}

function formatDateTime(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default PatientPayments;