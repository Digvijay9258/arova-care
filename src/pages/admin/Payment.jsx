import { createElement, useState } from "react";
import {
  ArrowDownToLine,
  CheckCircle2,
  Clock3,
  CreditCard,
  IndianRupee,
  Search,
  XCircle,
} from "lucide-react";

const paymentData = [
  {
    id: "PAY-1001",
    patient: "Rahul Sharma",
    doctor: "Dr. Ananya Verma",
    amount: 1200,
    method: "UPI",
    status: "Paid",
    date: "15 Sep 2026",
  },
  {
    id: "PAY-1002",
    patient: "Priya Singh",
    doctor: "Dr. Arjun Mehta",
    amount: 800,
    method: "Card",
    status: "Pending",
    date: "15 Sep 2026",
  },
  {
    id: "PAY-1003",
    patient: "Aman Gupta",
    doctor: "Dr. Neha Kapoor",
    amount: 1500,
    method: "UPI",
    status: "Paid",
    date: "14 Sep 2026",
  },
  {
    id: "PAY-1004",
    patient: "Sneha Yadav",
    doctor: "Dr. Rohan Singh",
    amount: 950,
    method: "Net Banking",
    status: "Failed",
    date: "14 Sep 2026",
  },
  {
    id: "PAY-1005",
    patient: "Vikas Kumar",
    doctor: "Dr. Ananya Verma",
    amount: 1100,
    method: "UPI",
    status: "Paid",
    date: "13 Sep 2026",
  },
];

function PaymentCard({ title, value, description, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          {icon && createElement(icon, { size: 20 })}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const config = {
    Paid: {
      icon: CheckCircle2,
      className: "bg-emerald-50 text-emerald-700",
    },
    Pending: {
      icon: Clock3,
      className: "bg-amber-50 text-amber-700",
    },
    Failed: {
      icon: XCircle,
      className: "bg-red-50 text-red-700",
    },
  };

  const item = config[status] || config.Pending;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${item.className}`}
    >
      {createElement(item.icon, { size: 13 })}
      {status}
    </span>
  );
}

function Payment() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const filteredPayments = paymentData.filter((payment) => {
    const matchesSearch =
      payment.id.toLowerCase().includes(search.toLowerCase()) ||
      payment.patient.toLowerCase().includes(search.toLowerCase()) ||
      payment.doctor.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      status === "All" || payment.status === status;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-medium text-slate-500">
            Finance
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
            Payments
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor patient payments and transaction status.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <ArrowDownToLine size={17} />
          Export Payments
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <PaymentCard
          title="Total Payments"
          value="₹4.85L"
          description="+12.8% this month"
          icon={IndianRupee}
        />

        <PaymentCard
          title="Successful"
          value="₹4.42L"
          description="91.1% success rate"
          icon={CheckCircle2}
        />

        <PaymentCard
          title="Pending"
          value="₹18.4K"
          description="Awaiting confirmation"
          icon={Clock3}
        />

        <PaymentCard
          title="Failed"
          value="₹9.7K"
          description="Requires attention"
          icon={XCircle}
        />
      </div>

      {/* Payment table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search payment, patient or doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-slate-400 focus:bg-white"
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none"
          >
            <option value="All">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Payment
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
                  Method
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </th>

                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Date
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredPayments.map((payment) => (
                <tr
                  key={payment.id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                        <CreditCard size={17} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {payment.id}
                        </p>

                        <p className="text-xs text-slate-400">
                          Transaction
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-slate-700">
                    {payment.patient}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {payment.doctor}
                  </td>

                  <td className="px-5 py-4 text-sm font-bold text-slate-900">
                    ₹{payment.amount.toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {payment.method}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={payment.status} />
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-500">
                    {payment.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredPayments.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-semibold text-slate-700">
                No payments found
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Try changing your search or status filter.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Payment;