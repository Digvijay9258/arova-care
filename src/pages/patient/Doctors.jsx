import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  CalendarDays,
  ChevronDown,
  Clock3,
  Filter,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { getDoctors } from "../../services/doctors";
import { createPatientAppointment } from "../../services/appointments";

function PatientDoctors() {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [specialtyFilter, setSpecialtyFilter] =
    useState("All specialties");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDoctor, setSelectedDoctor] =
    useState(null);

  const [isBooking, setIsBooking] = useState(false);

  const loadDoctors = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await getDoctors();

      const doctorList = Array.isArray(response)
        ? response
        : Array.isArray(response?.results)
          ? response.results
          : [];

      setDoctors(doctorList);
    } catch (requestError) {
      console.error(
        "ArovaCare doctor loading error:",
        requestError,
      );

      setDoctors([]);

      setError(
        extractApiError(
          requestError,
          "We could not load available doctors right now. Please try again.",
        ),
      );

      toast.error("Unable to load doctors.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const specialties = useMemo(() => {
    const uniqueSpecialties = new Set();

    doctors.forEach((doctor) => {
      const specialization =
        doctor?.specialization?.trim();

      if (specialization) {
        uniqueSpecialties.add(specialization);
      }
    });

    return [
      "All specialties",
      ...Array.from(uniqueSpecialties).sort((a, b) =>
        a.localeCompare(b),
      ),
    ];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return doctors.filter((doctor) => {
      const name =
        doctor?.full_name?.toLowerCase() || "";

      const specialty =
        doctor?.specialization?.toLowerCase() || "";

      const hospital =
        doctor?.hospital_or_clinic?.toLowerCase() || "";

      const matchesSearch =
        !search ||
        name.includes(search) ||
        specialty.includes(search) ||
        hospital.includes(search);

      const matchesSpecialty =
        specialtyFilter === "All specialties" ||
        doctor?.specialization === specialtyFilter;

      return matchesSearch && matchesSpecialty;
    });
  }, [
    doctors,
    searchTerm,
    specialtyFilter,
  ]);

  const clearFilters = () => {
    setSearchTerm("");
    setSpecialtyFilter("All specialties");
  };

  const handleBookAppointment = (doctor) => {
    setSelectedDoctor(doctor);
  };

  const handleBookingSuccess = (appointment) => {
    setSelectedDoctor(null);

    toast.success(
      "Appointment request submitted successfully.",
    );

    navigate("/patient/appointments", {
      state: {
        appointmentCreated: true,
        appointment,
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}

      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-teal-600">
            Patient portal
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Find a doctor
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Explore verified healthcare professionals available
            through ArovaCare and find the right doctor for your
            healthcare needs.
          </p>
        </div>

        <Link
          to="/patient/appointments"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <CalendarDays size={17} />
          My appointments
        </Link>
      </section>

      {/* Search */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="flex-1">
            <label
              htmlFor="doctor-search"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Search doctors
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="doctor-search"
                type="text"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                placeholder="Search by doctor name, specialty, or clinic"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
              />
            </div>
          </div>

          <div className="w-full lg:w-64">
            <label
              htmlFor="specialty-filter"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Specialty
            </label>

            <div className="relative">
              <select
                id="specialty-filter"
                value={specialtyFilter}
                onChange={(event) =>
                  setSpecialtyFilter(event.target.value)
                }
                className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 pr-10 text-sm font-medium text-slate-600 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
              >
                {specialties.map((specialty) => (
                  <option
                    key={specialty}
                    value={specialty}
                  >
                    {specialty}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>
        </div>

        {!isLoading &&
          !error &&
          specialties.length > 1 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <FilterChip
                icon={Filter}
                label="All specialties"
                active={
                  specialtyFilter ===
                  "All specialties"
                }
                onClick={() =>
                  setSpecialtyFilter(
                    "All specialties",
                  )
                }
              />

              {specialties
                .filter(
                  (specialty) =>
                    specialty !==
                    "All specialties",
                )
                .slice(0, 5)
                .map((specialty) => (
                  <FilterChip
                    key={specialty}
                    label={specialty}
                    active={
                      specialtyFilter ===
                      specialty
                    }
                    onClick={() =>
                      setSpecialtyFilter(
                        specialty,
                      )
                    }
                  />
                ))}
            </div>
          )}
      </section>

      {/* Doctor list */}

      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-950">
              Available doctors
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Find verified healthcare professionals and book an
              appointment.
            </p>
          </div>

          {!isLoading && !error && (
            <div className="text-xs font-medium text-slate-400">
              {filteredDoctors.length}{" "}
              {filteredDoctors.length === 1
                ? "doctor"
                : "doctors"}
            </div>
          )}
        </div>

        <div className="p-6">
          {isLoading ? (
            <LoadingDoctors />
          ) : error ? (
            <ErrorDoctors
              message={error}
              onRetry={loadDoctors}
            />
          ) : filteredDoctors.length === 0 ? (
            <EmptyDoctors
              hasDoctors={doctors.length > 0}
              searchTerm={searchTerm}
              specialtyFilter={specialtyFilter}
              onClearFilters={clearFilters}
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredDoctors.map((doctor) => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  onBook={handleBookAppointment}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Healthcare guidance */}

      <section className="grid gap-6 lg:grid-cols-2">
        <InformationCard
          icon={Stethoscope}
          title="Choosing a doctor"
          description="Consider the type of healthcare you need when selecting a doctor."
        >
          <InformationItem>
            Choose a specialty relevant to your healthcare concern
          </InformationItem>

          <InformationItem>
            Review the doctor's available profile information
          </InformationItem>

          <InformationItem>
            Check appointment availability before booking
          </InformationItem>

          <InformationItem>
            Keep relevant medical records available for your consultation
          </InformationItem>
        </InformationCard>

        <InformationCard
          icon={ShieldCheck}
          title="Healthcare privacy"
          description="Only share healthcare information through appropriate access controls."
        >
          <InformationItem>
            Keep your account credentials private
          </InformationItem>

          <InformationItem>
            Review access permissions before sharing medical records
          </InformationItem>

          <InformationItem>
            Use ArovaCare's secure healthcare workflows for consultations
          </InformationItem>

          <InformationItem>
            Avoid sharing sensitive medical documents through unsecured channels
          </InformationItem>
        </InformationCard>
      </section>

      {/* Booking modal */}

      {selectedDoctor && (
        <BookingModal
          doctor={selectedDoctor}
          isSubmitting={isBooking}
          setIsSubmitting={setIsBooking}
          onClose={() => {
            if (!isBooking) {
              setSelectedDoctor(null);
            }
          }}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}

/* ========================================================= */
/* API ERROR HELPER */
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

  const preferredFields = [
    "doctor",
    "appointment_date",
    "appointment_time",
    "reason",
    "notes",
    "non_field_errors",
  ];

  for (const field of preferredFields) {
    const value = data[field];

    if (Array.isArray(value) && value.length > 0) {
      return String(value[0]);
    }

    if (typeof value === "string") {
      return value;
    }
  }

  for (const [field, value] of Object.entries(data)) {
    if (Array.isArray(value) && value.length > 0) {
      return `${field}: ${String(value[0])}`;
    }

    if (typeof value === "string") {
      return `${field}: ${value}`;
    }
  }

  return fallback;
}

/* ========================================================= */
/* FILTER CHIP */
/* ========================================================= */

function FilterChip({
  icon,
  label,
  active,
  onClick,
}) {
  const Icon = icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition",
        active
          ? "border-teal-200 bg-teal-50 text-teal-700"
          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900",
      ].join(" ")}
    >
      {Icon ? (
        <Icon
          size={14}
          strokeWidth={1.9}
        />
      ) : null}

      {label}
    </button>
  );
}

/* ========================================================= */
/* DOCTOR CARD */
/* ========================================================= */

function DoctorCard({
  doctor,
  onBook,
}) {
  const consultationFee = Number(
    doctor?.consultation_fee,
  );

  const hasConsultationFee =
    Number.isFinite(consultationFee) &&
    consultationFee > 0;

  return (
    <article className="rounded-2xl border border-slate-200 p-5 transition hover:border-slate-300 hover:shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-teal-50 text-teal-600">
          {doctor?.profile_photo ? (
            <img
              src={doctor.profile_photo}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <UserRound size={21} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-slate-900">
                Dr. {doctor?.full_name || "Doctor"}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {doctor?.specialization ||
                  "Specialization not provided"}
              </p>
            </div>

            <span className="shrink-0 rounded-full bg-teal-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-teal-700">
              Verified
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {doctor?.qualification ? (
          <p className="text-xs text-slate-500">
            <span className="font-semibold text-slate-700">
              Qualification:
            </span>{" "}
            {doctor.qualification}
          </p>
        ) : null}

        {doctor?.experience_years !== undefined &&
        doctor?.experience_years !== null ? (
          <p className="text-xs text-slate-500">
            <span className="font-semibold text-slate-700">
              Experience:
            </span>{" "}
            {doctor.experience_years}{" "}
            {Number(doctor.experience_years) === 1
              ? "year"
              : "years"}
          </p>
        ) : null}

        {doctor?.hospital_or_clinic ? (
          <p className="text-xs text-slate-500">
            <span className="font-semibold text-slate-700">
              Practice:
            </span>{" "}
            {doctor.hospital_or_clinic}
          </p>
        ) : null}
      </div>

      {doctor?.bio ? (
        <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500">
          {doctor.bio}
        </p>
      ) : (
        <p className="mt-4 text-sm leading-6 text-slate-400">
          Doctor profile information is available through ArovaCare.
        </p>
      )}

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Consultation fee
          </p>

          <p className="mt-1 text-sm font-bold text-slate-900">
            {hasConsultationFee
              ? formatCurrency(consultationFee)
              : "Fee not provided"}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onBook(doctor)}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
      >
        <CalendarDays size={16} />
        Book appointment
      </button>
    </article>
  );
}

/* ========================================================= */
/* BOOKING MODAL */
/* ========================================================= */

function BookingModal({
  doctor,
  isSubmitting,
  setIsSubmitting,
  onClose,
  onSuccess,
}) {
  const [appointmentDate, setAppointmentDate] =
    useState("");

  const [appointmentTime, setAppointmentTime] =
    useState("");

  const [reason, setReason] = useState("");

  const [notes, setNotes] = useState("");

  const [formError, setFormError] = useState("");

  const consultationFee = Number(
    doctor?.consultation_fee,
  );

  const submitBooking = async (event) => {
    event.preventDefault();

    setFormError("");

    if (!appointmentDate) {
      setFormError(
        "Please select an appointment date.",
      );
      return;
    }

    if (!appointmentTime) {
      setFormError(
        "Please select an appointment time.",
      );
      return;
    }

    if (!reason.trim()) {
      setFormError(
        "Please provide the reason for your appointment.",
      );
      return;
    }

    /*
     * Keep the values exactly in the format expected by the
     * Django AppointmentSerializer:
     *
     * appointment_date -> YYYY-MM-DD
     * appointment_time -> HH:MM
     */

    const selectedDateTime = new Date(
      `${appointmentDate}T${appointmentTime}:00`,
    );

    if (
      Number.isNaN(selectedDateTime.getTime()) ||
      selectedDateTime.getTime() <= Date.now()
    ) {
      setFormError(
        "Please select a future appointment date and time.",
      );
      return;
    }

    const payload = {
      doctor: Number(doctor.id),
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
      reason: reason.trim(),
    };

    if (notes.trim()) {
      payload.notes = notes.trim();
    }

    console.log(
      "ArovaCare appointment payload:",
      payload,
    );

    setIsSubmitting(true);

    try {
      const appointment =
        await createPatientAppointment(payload);

      onSuccess(appointment);
    } catch (requestError) {
      console.error(
        "ArovaCare appointment creation error:",
        requestError,
      );

      const message = extractApiError(
        requestError,
        "We couldn't book this appointment. Please check the details and try again.",
      );

      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Modal header */}

        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-600">
              New appointment
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-950">
              Book with Dr.{" "}
              {doctor?.full_name || "Doctor"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {doctor?.specialization ||
                "Healthcare professional"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close booking dialog"
          >
            <X size={19} />
          </button>
        </div>

        <form
          onSubmit={submitBooking}
          className="space-y-5 px-6 py-6"
        >
          {/* Doctor information */}

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Doctor
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-900">
                  Dr.{" "}
                  {doctor?.full_name || "Doctor"}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {doctor?.hospital_or_clinic ||
                    doctor?.specialization ||
                    "Verified doctor"}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs font-medium text-slate-400">
                  Consultation fee
                </p>

                <p className="mt-1 text-sm font-bold text-slate-900">
                  {Number.isFinite(consultationFee) &&
                  consultationFee > 0
                    ? formatCurrency(
                        consultationFee,
                      )
                    : "Fee not provided"}
                </p>
              </div>
            </div>
          </div>

          {/* Date */}

          <div>
            <label
              htmlFor="appointment-date"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Appointment date
            </label>

            <div className="relative">
              <CalendarDays
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="appointment-date"
                type="date"
                value={appointmentDate}
                min={getTodayDate()}
                onChange={(event) => {
                  setAppointmentDate(
                    event.target.value,
                  );
                  setFormError("");
                }}
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 disabled:bg-slate-50"
              />
            </div>
          </div>

          {/* Time */}

          <div>
            <label
              htmlFor="appointment-time"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Appointment time
            </label>

            <div className="relative">
              <Clock3
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="appointment-time"
                type="time"
                value={appointmentTime}
                onChange={(event) => {
                  setAppointmentTime(
                    event.target.value,
                  );
                  setFormError("");
                }}
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 disabled:bg-slate-50"
              />
            </div>
          </div>

          {/* Reason */}

          <div>
            <label
              htmlFor="appointment-reason"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Reason for appointment
            </label>

            <textarea
              id="appointment-reason"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setFormError("");
              }}
              disabled={isSubmitting}
              rows={3}
              placeholder="Briefly describe why you would like to consult this doctor"
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 disabled:bg-slate-50"
            />
          </div>

          {/* Notes */}

          <div>
            <label
              htmlFor="appointment-notes"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Additional notes
              <span className="ml-1 font-normal text-slate-400">
                optional
              </span>
            </label>

            <textarea
              id="appointment-notes"
              value={notes}
              onChange={(event) => {
                setNotes(event.target.value);
                setFormError("");
              }}
              disabled={isSubmitting}
              rows={3}
              placeholder="Anything else the doctor should know?"
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 disabled:bg-slate-50"
            />
          </div>

          {/* Backend / validation error */}

          {formError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <p className="text-sm leading-6 text-red-700">
                {formError}
              </p>
            </div>
          ) : null}

          {/* Flow notice */}

          <div className="rounded-xl border border-teal-100 bg-teal-50/60 px-4 py-3">
            <p className="text-xs leading-5 text-teal-800">
              Your appointment request will be submitted for
              confirmation. Payment becomes available after the
              appointment is accepted.
            </p>
          </div>

          {/* Actions */}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                  Booking...
                </>
              ) : (
                <>
                  <CalendarDays size={16} />
                  Request appointment
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ========================================================= */
/* INFORMATION CARD */
/* ========================================================= */

function InformationCard({
  icon,
  title,
  description,
  children,
}) {
  const Icon = icon;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
          {Icon ? (
            <Icon size={19} />
          ) : null}
        </div>

        <div>
          <h2 className="font-semibold text-slate-950">
            {title}
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {children}
      </div>
    </section>
  );
}

/* ========================================================= */
/* INFORMATION ITEM */
/* ========================================================= */

function InformationItem({
  children,
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3">
      <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />

      <p className="text-sm leading-6 text-slate-600">
        {children}
      </p>
    </div>
  );
}

/* ========================================================= */
/* LOADING */
/* ========================================================= */

function LoadingDoctors() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-slate-200 p-5"
        >
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-slate-100" />

            <div className="flex-1">
              <div className="h-4 w-32 rounded bg-slate-100" />

              <div className="mt-2 h-3 w-24 rounded bg-slate-100" />
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <div className="h-3 w-full rounded bg-slate-100" />
            <div className="h-3 w-5/6 rounded bg-slate-100" />
            <div className="h-3 w-2/3 rounded bg-slate-100" />
          </div>

          <div className="mt-5 h-10 w-full rounded-xl bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

/* ========================================================= */
/* ERROR */
/* ========================================================= */

function ErrorDoctors({
  message,
  onRetry,
}) {
  return (
    <div className="flex min-h-96 flex-col items-center justify-center rounded-xl border border-dashed border-rose-200 bg-rose-50/40 px-6 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-rose-500 shadow-sm">
        <RefreshCw
          size={24}
          strokeWidth={1.8}
        />
      </div>

      <h3 className="mt-5 text-base font-semibold text-slate-900">
        Doctors could not be loaded
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
      >
        <RefreshCw size={16} />
        Try again
      </button>
    </div>
  );
}

/* ========================================================= */
/* EMPTY */
/* ========================================================= */

function EmptyDoctors({
  hasDoctors,
  searchTerm,
  specialtyFilter,
  onClearFilters,
}) {
  const hasFilters =
    searchTerm.trim().length > 0 ||
    specialtyFilter !== "All specialties";

  return (
    <div className="flex min-h-96 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
        {hasFilters ? (
          <Search
            size={25}
            strokeWidth={1.8}
          />
        ) : (
          <Stethoscope
            size={25}
            strokeWidth={1.8}
          />
        )}
      </div>

      <h3 className="mt-5 text-base font-semibold text-slate-900">
        {hasFilters
          ? "No doctors found"
          : hasDoctors
            ? "No matching doctors"
            : "No doctors available yet"}
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        {hasFilters
          ? "No verified doctors match your current search or specialty filter. Try changing your search."
          : "Verified healthcare professionals will appear here once doctor profiles are available through ArovaCare."}
      </p>

      {hasFilters ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-6 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Clear filters
        </button>
      ) : (
        <Link
          to="/patient/appointments"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          <CalendarDays size={17} />
          View appointments
        </Link>
      )}
    </div>
  );
}

/* ========================================================= */
/* HELPERS */
/* ========================================================= */

function formatCurrency(amount) {
  return `₹${Number(amount).toLocaleString(
    "en-IN",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  )}`;
}

function getTodayDate() {
  const now = new Date();

  const year = now.getFullYear();

  const month = String(
    now.getMonth() + 1,
  ).padStart(2, "0");

  const day = String(
    now.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default PatientDoctors;