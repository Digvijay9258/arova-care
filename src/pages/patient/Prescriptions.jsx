import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  FileText,
  Loader2,
  Pill,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  getPatientPrescription,
  getPatientPrescriptions,
} from "../../services/prescriptions";

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function normalizeList(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
}

function getMedicines(prescription) {
  return Array.isArray(prescription?.medicines)
    ? prescription.medicines
    : [];
}

function matchesSearch(prescription, searchTerm) {
  if (!searchTerm.trim()) {
    return true;
  }

  const query = searchTerm.trim().toLowerCase();

  const medicineText = getMedicines(prescription)
    .map((medicine) =>
      [
        medicine?.name,
        medicine?.dosage,
        medicine?.frequency,
        medicine?.duration,
      ]
        .filter(Boolean)
        .join(" "),
    )
    .join(" ");

  const searchableText = [
    prescription?.diagnosis,
    prescription?.instructions,
    prescription?.doctor_email,
    prescription?.patient_email,
    prescription?.appointment,
    medicineText,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return searchableText.includes(query);
}

function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const loadPrescriptions = async ({ refresh = false } = {}) => {
    try {
      setError("");

      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      const data = await getPatientPrescriptions();
      setPrescriptions(normalizeList(data));
    } catch (requestError) {
      console.error("Failed to load prescriptions:", requestError);

      setError(
        requestError?.response?.data?.detail ||
          requestError?.response?.data?.message ||
          "Unable to load your prescriptions right now.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const filteredPrescriptions = useMemo(() => {
    return prescriptions.filter((prescription) => {
      const matchesQuery = matchesSearch(prescription, searchTerm);

      if (!matchesQuery) {
        return false;
      }

      const hasFollowUp = Boolean(prescription?.follow_up_date);

      if (filter === "FOLLOW_UP") {
        return hasFollowUp;
      }

      if (filter === "NO_FOLLOW_UP") {
        return !hasFollowUp;
      }

      return true;
    });
  }, [prescriptions, searchTerm, filter]);

  const summary = useMemo(() => {
    const totalMedicines = prescriptions.reduce(
      (total, prescription) => {
        return total + getMedicines(prescription).length;
      },
      0,
    );

    const followUps = prescriptions.filter(
      (prescription) => Boolean(prescription?.follow_up_date),
    ).length;

    const prescribers = new Set(
      prescriptions
        .map((prescription) => prescription?.doctor_email)
        .filter(Boolean),
    );

    return {
      total: prescriptions.length,
      medicines: totalMedicines,
      followUps,
      prescribers: prescribers.size,
    };
  }, [prescriptions]);

  const openPrescription = async (prescription) => {
    if (!prescription?.id) {
      return;
    }

    setSelectedPrescription(prescription);
    setDetailError("");
    setIsDetailLoading(true);

    try {
      const data = await getPatientPrescription(prescription.id);
      setSelectedPrescription(data);
    } catch (requestError) {
      console.error("Failed to load prescription details:", requestError);

      setDetailError(
        requestError?.response?.data?.detail ||
          requestError?.response?.data?.message ||
          "Unable to load prescription details.",
      );
    } finally {
      setIsDetailLoading(false);
    }
  };

  const closePrescription = () => {
    setSelectedPrescription(null);
    setDetailError("");
  };

  const handleRetry = async () => {
    await loadPrescriptions();
  };

  const handleRefresh = async () => {
    await loadPrescriptions({ refresh: true });

    toast.success("Prescriptions refreshed");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Pill className="h-4 w-4" />
            Prescriptions
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Your prescriptions
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Review prescriptions issued by your healthcare providers,
            including medicines, instructions, and follow-up information.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing || isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRefreshing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Refresh
        </button>
      </div>

      {/* Security notice */}
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-lg bg-white p-2 text-emerald-600 shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Your prescription information is protected
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              Prescription records are retrieved from your authenticated
              patient account and are not populated with placeholder data.
            </p>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={FileText}
          label="Prescriptions"
          value={summary.total}
        />

        <SummaryCard
          icon={Pill}
          label="Medicines"
          value={summary.medicines}
        />

        <SummaryCard
          icon={CalendarDays}
          label="Follow-ups"
          value={summary.followUps}
        />

        <SummaryCard
          icon={UserRound}
          label="Prescribers"
          value={summary.prescribers}
        />
      </div>

      {/* Search and filter */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search diagnosis, medicine, doctor..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <FilterButton
              active={filter === "ALL"}
              onClick={() => setFilter("ALL")}
            >
              All prescriptions
            </FilterButton>

            <FilterButton
              active={filter === "FOLLOW_UP"}
              onClick={() => setFilter("FOLLOW_UP")}
            >
              Follow-up scheduled
            </FilterButton>

            <FilterButton
              active={filter === "NO_FOLLOW_UP"}
              onClick={() => setFilter("NO_FOLLOW_UP")}
            >
              No follow-up
            </FilterButton>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

            <div className="flex-1">
              <h2 className="text-sm font-semibold text-red-900">
                Unable to load prescriptions
              </h2>

              <p className="mt-1 text-sm leading-6 text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={handleRetry}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-red-700 shadow-sm ring-1 ring-inset ring-red-200 transition hover:bg-red-50"
              >
                <RefreshCw className="h-4 w-4" />
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col items-center gap-3 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />

            <div>
              <p className="text-sm font-semibold text-slate-900">
                Loading prescriptions
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Retrieving your prescription records securely.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && prescriptions.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <ClipboardList className="h-7 w-7" />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-slate-900">
            No prescriptions yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Prescriptions issued to you by your healthcare providers will
            appear here.
          </p>
        </div>
      )}

      {/* No filter results */}
      {!isLoading &&
        !error &&
        prescriptions.length > 0 &&
        filteredPrescriptions.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <Search className="h-7 w-7" />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-slate-900">
              No matching prescriptions
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Try changing your search or selecting a different filter.
            </p>
          </div>
        )}

      {/* Prescription list */}
      {!isLoading &&
        !error &&
        filteredPrescriptions.length > 0 && (
          <div className="space-y-4">
            {filteredPrescriptions.map((prescription) => (
              <PrescriptionCard
                key={prescription.id}
                prescription={prescription}
                onView={() => openPrescription(prescription)}
              />
            ))}
          </div>
        )}

      {/* Detail modal */}
      {selectedPrescription && (
        <PrescriptionDetailModal
          prescription={selectedPrescription}
          loading={isDetailLoading}
          error={detailError}
          onClose={closePrescription}
          onRetry={() => openPrescription(selectedPrescription)}
        />
      )}
    </div>
  );
}

function SummaryCard({ icon, label, value }) {
  const Icon = icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
          <Icon className="h-5 w-5" />
        </div>

        <span className="text-2xl font-bold text-slate-900">
          {value}
        </span>
      </div>

      <p className="mt-4 text-sm font-medium text-slate-500">
        {label}
      </p>
    </div>
  );
}
function FilterButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
        active
          ? "bg-emerald-600 text-white"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      }`}
    >
      {children}
    </button>
  );
}

function PrescriptionCard({ prescription, onView }) {
  const medicines = getMedicines(prescription);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <Pill className="h-3.5 w-3.5" />
              Prescription #{prescription.id}
            </span>

            {prescription.follow_up_date && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                <CalendarDays className="h-3.5 w-3.5" />
                Follow-up scheduled
              </span>
            )}
          </div>

          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            {prescription.diagnosis || "Prescription record"}
          </h2>

          <div className="mt-3 grid gap-2 text-sm text-slate-500 sm:grid-cols-2">
            <p className="flex items-center gap-2">
              <UserRound className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {prescription.doctor_email || "Doctor not specified"}
              </span>
            </p>

            <p className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 shrink-0" />
              {formatDate(prescription.created_at)}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {medicines.length}{" "}
              {medicines.length === 1 ? "medicine" : "medicines"}
            </span>

            {prescription.appointment && (
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                Appointment #{prescription.appointment}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onView}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          View details
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}

function PrescriptionDetailModal({
  prescription,
  loading,
  error,
  onClose,
  onRetry,
}) {
  const medicines = getMedicines(prescription);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Prescription details"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Modal header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
              <Pill className="h-4 w-4" />
              Prescription #{prescription.id}
            </div>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              {prescription.diagnosis || "Prescription details"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close prescription details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal content */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {loading && (
            <div className="flex min-h-48 items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />

                <p className="text-sm text-slate-500">
                  Loading prescription details...
                </p>
              </div>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

                <div>
                  <p className="text-sm font-semibold text-red-900">
                    Unable to load details
                  </p>

                  <p className="mt-1 text-sm text-red-700">
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-red-700 ring-1 ring-inset ring-red-200 hover:bg-red-50"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Try again
                  </button>
                </div>
              </div>
            </div>
          )}

          {!loading && !error && (
            <div className="space-y-6">
              {/* Basic information */}
              <section>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Prescription information
                </h3>

                <div className="mt-3 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                  <DetailItem
                    label="Doctor"
                    value={
                      prescription.doctor_email || "Not specified"
                    }
                  />

                  <DetailItem
                    label="Appointment"
                    value={
                      prescription.appointment
                        ? `#${prescription.appointment}`
                        : "Not specified"
                    }
                  />

                  <DetailItem
                    label="Created"
                    value={formatDateTime(prescription.created_at)}
                  />

                  <DetailItem
                    label="Last updated"
                    value={formatDateTime(prescription.updated_at)}
                  />
                </div>
              </section>

              {/* Medicines */}
              <section>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Medicines
                  </h3>

                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    {medicines.length}{" "}
                    {medicines.length === 1 ? "medicine" : "medicines"}
                  </span>
                </div>

                {medicines.length === 0 ? (
                  <div className="mt-3 rounded-xl border border-dashed border-slate-300 p-5 text-center">
                    <p className="text-sm text-slate-500">
                      No medicine details are available in this
                      prescription.
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-left">
                        <thead className="bg-slate-50">
                          <tr>
                            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Medicine
                            </th>

                            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Dosage
                            </th>

                            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Frequency
                            </th>

                            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Duration
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-200">
                          {medicines.map((medicine, index) => (
                            <tr key={`${medicine?.name || "medicine"}-${index}`}>
                              <td className="px-4 py-4 text-sm font-medium text-slate-900">
                                {medicine?.name || "Not specified"}
                              </td>

                              <td className="px-4 py-4 text-sm text-slate-600">
                                {medicine?.dosage || "Not specified"}
                              </td>

                              <td className="px-4 py-4 text-sm text-slate-600">
                                {medicine?.frequency || "Not specified"}
                              </td>

                              <td className="px-4 py-4 text-sm text-slate-600">
                                {medicine?.duration || "Not specified"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>

              {/* Instructions */}
              <section>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Instructions
                </h3>

                <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {prescription.instructions ||
                      "No additional instructions were provided."}
                  </p>
                </div>
              </section>

              {/* Follow-up */}
              <section>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Follow-up
                </h3>

                <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="rounded-lg bg-white p-2 text-emerald-600 shadow-sm">
                    <CalendarDays className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Follow-up date
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {formatDate(prescription.follow_up_date)}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>

        {/* Modal footer */}
        <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500">{label}</p>

      <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}

export default Prescriptions;