import { createElement, useMemo, useState } from "react";

import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  IndianRupee,
  MoreHorizontal,
  Search,
  TrendingUp,
  Wallet,
  XCircle,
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


const revenueData = [
  { month: "Apr", revenue: 82000 },
  { month: "May", revenue: 97000 },
  { month: "Jun", revenue: 112000 },
  { month: "Jul", revenue: 128000 },
  { month: "Aug", revenue: 141000 },
  { month: "Sep", revenue: 156000 },
];


const transactions = [];


function AdminRevenue() {
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("6M");

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return transactions.filter((transaction) => {
      if (!query) return true;

      return (
        transaction.patientName?.toLowerCase().includes(query) ||
        transaction.doctorName?.toLowerCase().includes(query) ||
        transaction.transactionId?.toLowerCase().includes(query)
      );
    });
  }, [search]);


  return (
    <div className="space-y-8">

      {/* Header */}
      <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm">
            <Wallet size={14} />
            Financial overview
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Revenue & Payments
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Monitor ArovaCare platform revenue, doctor payouts,
            transactions, and payment activity.
          </p>
        </div>

        <div className="flex items-center gap-2">

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
            <CalendarDays size={15} className="text-slate-400" />

            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              className="bg-transparent text-sm font-medium text-slate-700 outline-none"
            >
              <option value="1M">Last 30 days</option>
              <option value="3M">Last 3 months</option>
              <option value="6M">Last 6 months</option>
              <option value="1Y">Last year</option>
            </select>
          </div>

        </div>
      </section>


      {/* KPI cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <RevenueCard
          title="Total revenue"
          value="₹7.16L"
          change="+12.8%"
          positive
          icon={IndianRupee}
          description="vs previous period"
        />

        <RevenueCard
          title="Platform earnings"
          value="₹1.43L"
          change="+9.4%"
          positive
          icon={TrendingUp}
          description="platform fees"
        />

        <RevenueCard
          title="Doctor payouts"
          value="₹5.73L"
          change="+11.2%"
          positive
          icon={Wallet}
          description="paid to doctors"
        />

        <RevenueCard
          title="Pending payments"
          value="₹18.4K"
          change="-4.2%"
          positive
          icon={Clock3}
          description="awaiting settlement"
        />

      </section>


      {/* Main analytics */}
      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">

        {/* Revenue chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Revenue overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Platform revenue trend over the selected period.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-emerald-600">
              <ArrowUpRight size={15} />
              12.8%
            </div>

          </div>

       <div className="mt-8 w-full" style={{ height: "300px" }}>

            <ResponsiveContainer width="100%" height="100%">

              <AreaChart data={revenueData}>

                <defs>
                  <linearGradient
                    id="revenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopOpacity={0.25}
                    />

                    <stop
                      offset="100%"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) =>
                    `₹${value / 1000}k`
                  }
                />

                <Tooltip
                  formatter={(value) =>
                    `₹${Number(value).toLocaleString("en-IN")}`
                  }
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  strokeWidth={2.5}
                  fill="url(#revenueGradient)"
                  fillOpacity={1}
                />

              </AreaChart>

            </ResponsiveContainer>

          </div>
        </div>


        {/* Revenue breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <h2 className="text-base font-semibold text-slate-950">
            Revenue breakdown
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Current financial distribution.
          </p>

          <div className="mt-7 space-y-6">

            <Breakdown
              label="Doctor consultations"
              value="₹5.73L"
              percentage="80%"
            />

            <Breakdown
              label="Platform fees"
              value="₹1.43L"
              percentage="20%"
            />

          </div>

          <div className="mt-8 rounded-xl bg-slate-50 p-4">

            <p className="text-xs font-medium text-slate-500">
              Total processed
            </p>

            <p className="mt-1 text-xl font-bold text-slate-950">
              ₹7.16L
            </p>

          </div>

        </div>

      </section>


      {/* Transactions */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 p-5 sm:p-6">

          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Recent transactions
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Track recent patient payments and settlements.
              </p>
            </div>


            <div className="relative sm:w-72">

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
                placeholder="Search transactions..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
              />

            </div>

          </div>

        </div>


        {filteredTransactions.length === 0 ? (

          <div className="px-6 py-16 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <CreditCard size={24} />
            </div>

            <h3 className="mt-5 text-sm font-semibold text-slate-900">
              No transactions available yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Real payment transactions will appear here once
              the payment system is connected to the backend.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-full">

              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-left">

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Transaction
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Patient
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Doctor
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Amount
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>

                  <th className="px-5 py-3 text-right">
                    <MoreHorizontal size={16} />
                  </th>

                </tr>
              </thead>

              <tbody>

                {filteredTransactions.map((transaction) => (
                  <TransactionRow
                    key={transaction.id}
                    transaction={transaction}
                  />
                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>
  );
}

function RevenueCard({
  title,
  value,
  change,
  positive,
  icon,
  description,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          {icon && createElement(icon, { size: 19 })}
        </div>

        <span
          className={`inline-flex items-center gap-1 text-xs font-semibold ${
            positive ? "text-emerald-600" : "text-rose-600"
          }`}
        >
          {positive ? (
            <ArrowUpRight size={14} />
          ) : (
            <ArrowDownRight size={14} />
          )}

          {change}
        </span>
      </div>

      <p className="mt-5 text-xs font-medium text-slate-500">
        {title}
      </p>

      <p className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {description}
      </p>
    </div>
  );
}

function Breakdown({
  label,
  value,
  percentage,
}) {
  return (
    <div>

      <div className="flex items-center justify-between">

        <span className="text-sm font-medium text-slate-700">
          {label}
        </span>

        <span className="text-sm font-semibold text-slate-900">
          {value}
        </span>

      </div>

      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">

        <div
          className="h-full rounded-full bg-slate-800"
          style={{ width: percentage }}
        />

      </div>

      <p className="mt-1 text-right text-xs text-slate-400">
        {percentage}
      </p>

    </div>
  );
}


function TransactionRow({ transaction }) {
  return (
    <tr className="border-b border-slate-100 last:border-0">

      <td className="px-5 py-4">
        <p className="text-sm font-semibold text-slate-900">
          {transaction.transactionId}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {transaction.date}
        </p>
      </td>

      <td className="px-5 py-4 text-sm text-slate-700">
        {transaction.patientName}
      </td>

      <td className="px-5 py-4 text-sm text-slate-700">
        {transaction.doctorName}
      </td>

      <td className="px-5 py-4 text-sm font-semibold text-slate-900">
        ₹{transaction.amount}
      </td>

      <td className="px-5 py-4">
        <PaymentStatus status={transaction.status} />
      </td>

      <td className="px-5 py-4 text-right">
        <button
          type="button"
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <MoreHorizontal size={17} />
        </button>
      </td>

    </tr>
  );
}


function PaymentStatus({ status }) {
  if (status === "SUCCESS") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 size={13} />
        Paid
      </span>
    );
  }

  if (status === "PENDING") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
        <Clock3 size={13} />
        Pending
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
      <XCircle size={13} />
      Failed
    </span>
  );
}


export default AdminRevenue;