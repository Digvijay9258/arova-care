import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowDownToLine,
  CalendarDays,
  CheckCircle2,
  Clock3,
  IndianRupee,
  Loader2,
  RefreshCw,
  WalletCards,
  XCircle,
} from "lucide-react";

import {
  getDoctorEarnings,
  getDoctorPayments,
  getDoctorSettlements,
} from "../../services/doctorRevenue";

function normalizeList(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.payments)) {
    return data.payments;
  }

  if (Array.isArray(data?.earnings)) {
    return data.earnings;
  }

  if (Array.isArray(data?.settlements)) {
    return data.settlements;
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

  return "Unable to load revenue information.";
}

function getNumericValue(...values) {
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
  const amount = getNumericValue(value);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value) {
  if (!value) {
    return "Date unavailable";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getPaymentAmount(item) {
  return getNumericValue(
    item?.amount,
    item?.paid_amount,
    item?.payment_amount,
    item?.doctor_amount,
    item?.net_amount,
    item?.total_amount,
  );
}

function getPaymentStatus(item) {
  return (
    item?.status ||
    item?.payment_status ||
    item?.transaction_status ||
    "UNKNOWN"
  );
}

function getSettlementAmount(item) {
  return getNumericValue(
    item?.amount,
    item?.settlement_amount,
    item?.net_amount,
    item?.total_amount,
  );
}

function getStatusConfig(status) {
  const normalized = String(status || "UNKNOWN").toUpperCase();

  if (
    normalized === "SUCCESS" ||
    normalized === "PAID" ||
    normalized === "COMPLETED"
  ) {
    return {
      label: normalized === "PAID" ? "Paid" : "Completed",
      className:
        "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }

  if (
    normalized === "PENDING" ||
    normalized === "PROCESSING" ||
    normalized === "CREATED"
  ) {
    return {
      label:
        normalized.charAt(0) +
        normalized.slice(1).toLowerCase(),
      className:
        "bg-amber-50 text-amber-700 border-amber-200",
    };
  }

  if (
    normalized === "FAILED" ||
    normalized === "REJECTED" ||
    normalized === "CANCELLED"
  ) {
    return {
      label:
        normalized.charAt(0) +
        normalized.slice(1).toLowerCase(),
      className:
        "bg-rose-50 text-rose-700 border-rose-200",
    };
  }

  return {
    label:
      normalized.charAt(0) +
      normalized.slice(1).toLowerCase(),
    className:
      "bg-slate-100 text-slate-600 border-slate-200",
  };
}

function StatusBadge({ status }) {
  const config = getStatusConfig(status);

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

function SummaryCard({ label, value, icon }) {
  const Icon = icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <Icon size={19} />
        </div>
      </div>
    </div>
  );
}

function PaymentRow({ payment }) {
  const amount = getPaymentAmount(payment);
  const status = getPaymentStatus(payment);

  const patient =
    payment?.patient_name ||
    payment?.patient_full_name ||
    payment?.patient_email ||
    "Patient";

  const date =
    payment?.created_at ||
    payment?.paid_at ||
    payment?.payment_date ||
    payment?.updated_at;

  return (
    <div className="grid gap-3 border-b border-slate-100 px-5 py-4 last:border-b-0 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-center">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-900">
          {patient}
        </p>

        {payment?.patient_email && (
          <p className="mt-1 truncate text-xs text-slate-400">
            {payment.patient_email}
          </p>
        )}
      </div>

      <div>
        <p className="text-xs text-slate-400">
          Payment
        </p>

        <p className="mt-1 text-sm font-medium text-slate-800">
          {formatCurrency(amount)}
        </p>
      </div>

      <div>
        <p className="text-xs text-slate-400">
          Date
        </p>

        <p className="mt-1 text-sm text-slate-700">
          {formatDate(date)}
        </p>
      </div>

      <div className="md:justify-self-end">
        <StatusBadge status={status} />
      </div>
    </div>
  );
}

function SettlementRow({ settlement }) {
  const amount = getSettlementAmount(settlement);

  const status =
    settlement?.status ||
    settlement?.settlement_status ||
    "UNKNOWN";

  const date =
    settlement?.created_at ||
    settlement?.processed_at ||
    settlement?.settlement_date ||
    settlement?.updated_at;

  return (
    <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-slate-900">
          Settlement
        </p>

        <p className="mt-1 text-xs text-slate-400">
          {formatDate(date)}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <p className="text-sm font-semibold text-slate-900">
          {formatCurrency(amount)}
        </p>

        <StatusBadge status={status} />
      </div>
    </div>
  );
}

export default function DoctorRevenue() {
  const paymentsQuery = useQuery({
    queryKey: ["doctor-payments"],
    queryFn: getDoctorPayments,
  });

  const earningsQuery = useQuery({
    queryKey: ["doctor-earnings"],
    queryFn: getDoctorEarnings,
  });

  const settlementsQuery = useQuery({
    queryKey: ["doctor-settlements"],
    queryFn: getDoctorSettlements,
  });

  const payments = useMemo(
    () => normalizeList(paymentsQuery.data),
    [paymentsQuery.data],
  );

  const earnings = useMemo(
    () => normalizeList(earningsQuery.data),
    [earningsQuery.data],
  );

  const settlements = useMemo(
    () => normalizeList(settlementsQuery.data),
    [settlementsQuery.data],
  );

  const isLoading =
    paymentsQuery.isLoading ||
    earningsQuery.isLoading ||
    settlementsQuery.isLoading;

  const hasError =
    paymentsQuery.isError ||
    earningsQuery.isError ||
    settlementsQuery.isError;

  const error =
    paymentsQuery.error ||
    earningsQuery.error ||
    settlementsQuery.error;

  const summary = useMemo(() => {
    const completedPayments = payments.filter((payment) => {
      const status = getPaymentStatus(payment).toUpperCase();

      return (
        status === "SUCCESS" ||
        status === "PAID" ||
        status === "COMPLETED"
      );
    });

    const completedAmount = completedPayments.reduce(
      (total, payment) =>
        total + getPaymentAmount(payment),
      0,
    );

    const earningAmount = earnings.reduce(
      (total, earning) =>
        total +
        getNumericValue(
          earning?.amount,
          earning?.earning,
          earning?.earned_amount,
          earning?.net_amount,
          earning?.total_amount,
        ),
      0,
    );

    const settlementAmount = settlements.reduce(
      (total, settlement) =>
        total + getSettlementAmount(settlement),
      0,
    );

    return {
      payments: payments.length,
      completedPayments: completedPayments.length,
      completedAmount,
      earningAmount,
      settlementAmount,
      settlements: settlements.length,
    };
  }, [payments, earnings, settlements]);

  const refreshAll = () => {
    paymentsQuery.refetch();
    earningsQuery.refetch();
    settlementsQuery.refetch();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-105 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Loader2
            size={18}
            className="animate-spin"
          />
          Loading revenue...
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <h1 className="text-lg font-semibold text-rose-900">
          Unable to load revenue
        </h1>

        <p className="mt-2 text-sm text-rose-700">
          {extractApiError(error)}
        </p>

        <button
          type="button"
          onClick={refreshAll}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-200 transition hover:bg-rose-100"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Revenue
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View your payment activity, earnings and settlements.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshAll}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Completed payments"
          value={summary.completedPayments}
          icon={CheckCircle2}
        />

        <SummaryCard
          label="Payment volume"
          value={formatCurrency(summary.completedAmount)}
          icon={IndianRupee}
        />

        <SummaryCard
          label="Earnings"
          value={formatCurrency(summary.earningAmount)}
          icon={WalletCards}
        />

        <SummaryCard
          label="Settlements"
          value={formatCurrency(summary.settlementAmount)}
          icon={ArrowDownToLine}
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Payment activity
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Payments associated with your doctor account.
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {summary.payments}
            </span>
          </div>
        </div>

        {payments.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <WalletCards className="mx-auto text-slate-400" size={24} />

            <p className="mt-3 text-sm font-medium text-slate-700">
              No payment records
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Payment activity will appear here when transactions are available.
            </p>
          </div>
        ) : (
          payments.map((payment, index) => (
            <PaymentRow
              key={
                payment?.id ??
                payment?.payment_id ??
                `payment-${index}`
              }
              payment={payment}
            />
          ))
        )}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Earnings
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Earnings records returned by the backend.
            </p>
          </div>

          {earnings.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <IndianRupee
                className="mx-auto text-slate-400"
                size={24}
              />

              <p className="mt-3 text-sm font-medium text-slate-700">
                No earnings records
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Earnings will appear here once the backend records them.
              </p>
            </div>
          ) : (
            <div>
              {earnings.map((earning, index) => (
                <div
                  key={
                    earning?.id ??
                    `earning-${index}`
                  }
                  className="flex items-center justify-between border-b border-slate-100 px-5 py-4 last:border-b-0"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      Earning
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {formatDate(
                        earning?.created_at ||
                          earning?.earning_date ||
                          earning?.updated_at,
                      )}
                    </p>
                  </div>

                  <p className="text-sm font-semibold text-slate-900">
                    {formatCurrency(
                      getNumericValue(
                        earning?.amount,
                        earning?.earning,
                        earning?.earned_amount,
                        earning?.net_amount,
                        earning?.total_amount,
                      ),
                    )}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Settlements
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Settlement records returned by the backend.
            </p>
          </div>

          {settlements.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <CalendarDays
                className="mx-auto text-slate-400"
                size={24}
              />

              <p className="mt-3 text-sm font-medium text-slate-700">
                No settlements
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Settlement activity will appear here when available.
              </p>
            </div>
          ) : (
            <div>
              {settlements.map((settlement, index) => (
                <SettlementRow
                  key={
                    settlement?.id ??
                    `settlement-${index}`
                  }
                  settlement={settlement}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}