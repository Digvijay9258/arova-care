import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  ClipboardList,
  FileText,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  Stethoscope,
  UserRound,
} from "lucide-react";

import { getDoctorPrescriptions } from "../../services/doctorPrescriptions";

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

  return "Unable to load prescriptions.";
}

function normalizePrescriptions(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.prescriptions)) {
    return data.prescriptions;
  }

  return [];
}

function getPatientName(prescription) {
  return (
    prescription?.patient_name ||
    prescription?.patient_full_name ||
    prescription?.patient_email ||
    (prescription?.patient !== undefined &&
    prescription?.patient !== null
      ? `Patient #${prescription.patient}`
      : "Patient")
  );
}

function getPatientEmail(prescription) {
  return prescription?.patient_email || "";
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

function formatDateTime(value) {
  if (!value) {
    return "Date unavailable";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getMedicineCount(medicines) {
  if (Array.isArray(medicines)) {
    return medicines.length;
  }

  if (typeof medicines === "string" && medicines.trim()) {
    return medicines
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean).length;
  }

  if (
    medicines &&
    typeof medicines === "object"
  ) {
    return Object.keys(medicines).length;
  }

  return 0;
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

function PrescriptionCard({ prescription }) {
  const medicineCount = getMedicineCount(
    prescription?.medicines,
  );

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <FileText size={19} />
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-slate-900">
                {getPatientName(prescription)}
              </h2>

              {getPatientEmail(prescription) && (
                <div className="mt-2 flex min-w-0 items-center gap-2 text-sm text-slate-500">
                  <Mail size={15} className="shrink-0" />

                  <span className="truncate">
                    {getPatientEmail(prescription)}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            <ClipboardList size={14} />
            Prescription #{prescription?.id ?? "—"}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-400">
              <Stethoscope size={14} />
              Diagnosis
            </div>

            <p className="mt-2 text-sm font-medium text-slate-800">
              {prescription?.diagnosis || "Not provided"}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-400">
              <CalendarDays size={14} />
              Follow-up
            </div>

            <p className="mt-2 text-sm font-medium text-slate-800">
              {prescription?.follow_up_date
                ? formatDate(prescription.follow_up_date)
                : "Not scheduled"}
            </p>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Medicines
            </p>

            <span className="text-xs text-slate-400">
              {medicineCount}{" "}
              {medicineCount === 1 ? "medicine" : "medicines"}
            </span>
          </div>

          <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
            {Array.isArray(prescription?.medicines) ? (
              prescription.medicines.length > 0 ? (
                <div className="space-y-3">
                  {prescription.medicines.map((medicine, index) => (
                    <div
                      key={`${prescription.id}-medicine-${index}`}
                      className="rounded-lg border border-slate-200 bg-white p-3"
                    >
                      <p className="text-sm font-medium text-slate-800">
                        {typeof medicine === "string"
                          ? medicine
                          : medicine?.name ||
                            medicine?.medicine ||
                            `Medicine ${index + 1}`}
                      </p>

                      {typeof medicine === "object" &&
                        medicine &&
                        (medicine.dosage ||
                          medicine.frequency ||
                          medicine.duration) && (
                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            {[
                              medicine.dosage,
                              medicine.frequency,
                              medicine.duration,
                            ]
                              .filter(Boolean)
                              .join(" • ")}
                          </p>
                        )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No medicines recorded.
                </p>
              )
            ) : (
              <p className="whitespace-pre-line text-sm leading-6 text-slate-700">
                {prescription?.medicines || "No medicines recorded."}
              </p>
            )}
          </div>
        </div>

        {prescription?.instructions && (
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Instructions
            </p>

            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
              {prescription.instructions}
            </p>
          </div>
        )}

        <div className="flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
          <CalendarDays size={14} />

          <span>
            Created{" "}
            {prescription?.created_at
              ? formatDateTime(prescription.created_at)
              : "date unavailable"}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function DoctorPrescriptions() {
  const [search, setSearch] = useState("");

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["doctor-prescriptions"],
    queryFn: getDoctorPrescriptions,
  });

  const prescriptions = useMemo(
    () => normalizePrescriptions(data),
    [data],
  );

  const filteredPrescriptions = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return prescriptions;
    }

    return prescriptions.filter((prescription) => {
      const searchableText = [
        getPatientName(prescription),
        prescription?.patient_email,
        prescription?.diagnosis,
        prescription?.instructions,
        prescription?.medicines,
        prescription?.id,
        prescription?.appointment,
      ]
        .filter(
          (value) =>
            value !== undefined &&
            value !== null &&
            String(value).trim() !== "",
        )
        .map((value) => String(value))
        .join(" ")
        .toLowerCase();

      return searchableText.includes(term);
    });
  }, [prescriptions, search]);

  const summary = useMemo(() => {
    const withFollowUp = prescriptions.filter(
      (prescription) =>
        Boolean(prescription?.follow_up_date),
    ).length;

    const totalMedicines = prescriptions.reduce(
      (total, prescription) =>
        total + getMedicineCount(prescription?.medicines),
      0,
    );

    return {
      total: prescriptions.length,
      withFollowUp,
      totalMedicines,
    };
  }, [prescriptions]);

  if (isLoading) {
    return (
      <div className="flex min-h-105 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading prescriptions...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <h1 className="text-lg font-semibold text-rose-900">
          Unable to load prescriptions
        </h1>

        <p className="mt-2 text-sm text-rose-700">
          {extractApiError(error)}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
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
            Prescriptions
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review prescription records created for your patients.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          label="Total prescriptions"
          value={summary.total}
          icon={FileText}
        />

        <SummaryCard
          label="With follow-up"
          value={summary.withFollowUp}
          icon={CalendarDays}
        />

        <SummaryCard
          label="Medicines recorded"
          value={summary.totalMedicines}
          icon={Stethoscope}
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative w-full lg:max-w-md">
          <Search
            size={17}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search patient, diagnosis or medicine..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
          />
        </div>
      </section>

      {filteredPrescriptions.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <FileText size={21} />
          </div>

          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No prescriptions found
          </h2>

          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            Prescription records will appear here when they are
            available for your doctor account.
          </p>
        </section>
      ) : (
        <section className="grid gap-4 xl:grid-cols-2">
          {filteredPrescriptions.map((prescription) => (
            <PrescriptionCard
              key={prescription.id}
              prescription={prescription}
            />
          ))}
        </section>
      )}
    </div>
  );
}