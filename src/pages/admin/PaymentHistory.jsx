import { createElement, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Download,
  FileText,
  Search,
  XCircle,
} from "lucide-react";

const historyData = [
  {
    id: "PAY-1001",
    patient: "Rahul Sharma",
    doctor: "Dr. Ananya Verma",
    service: "Video Consultation",
    amount: 1200,
    method: "UPI",
    status: "Paid",
    date: "15 Sep 2026",
    time: "10:42 AM",
  },
  {
    id: "PAY-1002",
    patient: "Priya Singh",
    doctor: "Dr. Arjun Mehta",
    service: "Clinic Consultation",
    amount: 800,
    method: "Card",
    status: "Pending",
    date: "15 Sep 2026",
    time: "09:18 AM",
  },
  {
    id: "PAY-1003",
    patient: "Aman Gupta",
    doctor: "Dr. Neha Kapoor",
    service: "Video Consultation",
    amount: 1500,
    method: "UPI",
    status: "Paid",
    date: "14 Sep 2026",
    time: "06:32 PM",
  },
  {
    id: "PAY-1004",
    patient: "Sneha Yadav",
    doctor: "Dr. Rohan Singh",
    service: "Clinic Consultation",
    amount: 950,
    method: "Net Banking",
    status: "Failed",
    date: "14 Sep 2026",
    time: "02:16 PM",
  },
  {
    id: "PAY-1005",
    patient: "Vikas Kumar",
    doctor: "Dr. Ananya Verma",
    service: "Video Consultation",
    amount: 1100,
    method: "UPI",
    status: "Paid",
    date: "13 Sep 2026",
    time: "11:24 AM",
  },
  {
    id: "PAY-1006",
    patient: "Neha Singh",
    doctor: "Dr. Arjun Mehta",
    service: "Follow-up Consultation",
    amount: 600,
    method: "UPI",
    status: "Paid",
    date: "12 Sep 2026",
    time: "04:12 PM",
  },
];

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

function PaymentHistory() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [method, setMethod] = useState("All");

  const filteredHistory = useMemo(() => {
    return historyData.filter((payment) => {
      const query = search.toLowerCase();

      const matchesSearch =
        payment.id.toLowerCase().includes(query) ||
        payment.patient.toLowerCase().includes(query) ||
        payment.doctor.toLowerCase().includes(query) ||
        payment.service.toLowerCase().includes(query);

      const matchesStatus =
        status === "All" || payment.status === status;

      const matchesMethod =
        method === "All" || payment.method === method;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [search, status, method]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-medium text-slate-500">
            Finance
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
            Payment History
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Complete transaction history across the ArovaCare platform.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <Download size={17} />
          Export History
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {/* Search */}
          <div className="relative xl:col-span-2">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search transaction, patient, doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-slate-400 focus:bg-white"
            />
          </div>

          {/* Status */}
          <div className="relative">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 pr-10 text-sm font-medium text-slate-700 outline-none"
            >
              <option value="All">All Status</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>

          {/* Payment method */}
          <div className="relative">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 pr-10 text-sm font-medium text-slate-700 outline-none"
            >
              <option value="All">All Methods</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Net Banking">Net Banking</option>
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>
        </div>
      </div>

      {/* History table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-slate-500" />

            <h2 className="text-sm font-bold text-slate-900">
              Transactions
            </h2>

            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">
              {filteredHistory.length}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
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
                  Service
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
              {filteredHistory.map((payment) => (
                <tr
                  key={payment.id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-slate-800">
                      {payment.id}
                    </p>

                    <p className="mt-0.5 text-xs text-slate-400">
                      {payment.time}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-slate-700">
                    {payment.patient}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {payment.doctor}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {payment.service}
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

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <CalendarDays size={14} />
                      {payment.date}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredHistory.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-semibold text-slate-700">
                No transactions found
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Try adjusting your filters.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PaymentHistory;