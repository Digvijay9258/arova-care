import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  Building2,
  BriefcaseBusiness,
  CircleAlert,
  FileText,
  Hospital,
  IndianRupee,
  Loader2,
  Mail,
  RefreshCw,
  Save,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import {
  getDoctorProfile,
  updateDoctorProfile,
} from "../../services/doctorProfile";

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

  return "Unable to complete the request.";
}

function InputField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
  icon: Icon,
  min,
  step,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}

        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          min={min}
          step={step}
          className={`w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 ${
            Icon ? "pl-10" : "pl-4"
          } ${
            disabled
              ? "cursor-not-allowed bg-slate-50 text-slate-500"
              : ""
          }`}
        />
      </div>
    </div>
  );
}

function TextAreaField({
  label,
  name,
  value,
  onChange,
  placeholder,
  rows = 5,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
      />
    </div>
  );
}

function VerificationBadge({ status }) {
  const normalized = String(status || "").toUpperCase();

  if (normalized === "VERIFIED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
        <BadgeCheck size={14} />
        Verified
      </span>
    );
  }

  if (normalized === "REJECTED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700">
        <CircleAlert size={14} />
        Rejected
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
      <ShieldCheck size={14} />
      Pending verification
    </span>
  );
}

export default function DoctorSettings() {
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    full_name: "",
    specialization: "",
    qualification: "",
    experience_years: "",
    hospital_or_clinic: "",
    consultation_fee: "",
    bio: "",
  });

  const {
    data: profile,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["doctor-profile"],
    queryFn: getDoctorProfile,
  });

  useEffect(() => {
    if (!profile) {
      return;
    }

    setForm({
      full_name: profile.full_name || "",
      specialization: profile.specialization || "",
      qualification: profile.qualification || "",
      experience_years:
        profile.experience_years !== null &&
        profile.experience_years !== undefined
          ? String(profile.experience_years)
          : "",
      hospital_or_clinic: profile.hospital_or_clinic || "",
      consultation_fee:
        profile.consultation_fee !== null &&
        profile.consultation_fee !== undefined
          ? String(profile.consultation_fee)
          : "",
      bio: profile.bio || "",
    });
  }, [profile]);

  const mutation = useMutation({
    mutationFn: updateDoctorProfile,

    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(
        ["doctor-profile"],
        updatedProfile,
      );

      toast.success("Doctor profile updated successfully.");
    },

    onError: (requestError) => {
      toast.error(extractApiError(requestError));
    },
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const payload = {
      full_name: form.full_name.trim(),
      specialization: form.specialization.trim(),
      qualification: form.qualification.trim(),
      hospital_or_clinic: form.hospital_or_clinic.trim(),
      bio: form.bio.trim(),
    };

    if (form.experience_years !== "") {
      payload.experience_years = Number(
        form.experience_years,
      );
    }

    if (form.consultation_fee !== "") {
      payload.consultation_fee = Number(
        form.consultation_fee,
      );
    }

    mutation.mutate(payload);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-105 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading doctor profile...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <div className="flex items-start gap-3">
          <CircleAlert
            size={20}
            className="mt-0.5 text-rose-600"
          />

          <div>
            <h1 className="text-lg font-semibold text-rose-900">
              Unable to load profile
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
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Doctor Settings
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your professional profile and consultation information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching || mutation.isPending}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-slate-100 text-slate-600">
              {profile?.profile_photo ? (
                <img
                  src={profile.profile_photo}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={24} />
              )}
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {profile?.full_name || "Doctor"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {profile?.specialization ||
                  "Specialization not provided"}
              </p>
            </div>
          </div>

          <VerificationBadge
            status={profile?.verification_status}
          />
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Professional information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Keep your professional details up to date.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <InputField
              label="Full name"
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              placeholder="Enter your full name"
              icon={UserRound}
            />

            <InputField
              label="Specialization"
              name="specialization"
              value={form.specialization}
              onChange={handleChange}
              placeholder="e.g. General Medicine"
              icon={Stethoscope}
            />

            <InputField
              label="Qualification"
              name="qualification"
              value={form.qualification}
              onChange={handleChange}
              placeholder="e.g. MBBS, MD"
              icon={FileText}
            />

            <InputField
              label="Experience"
              name="experience_years"
              value={form.experience_years}
              onChange={handleChange}
              placeholder="Years of experience"
              type="number"
              min="0"
              step="1"
              icon={BriefcaseBusiness}
            />

            <InputField
              label="Hospital / Clinic"
              name="hospital_or_clinic"
              value={form.hospital_or_clinic}
              onChange={handleChange}
              placeholder="Hospital or clinic name"
              icon={Building2}
            />

            <InputField
              label="Consultation fee"
              name="consultation_fee"
              value={form.consultation_fee}
              onChange={handleChange}
              placeholder="Enter consultation fee"
              type="number"
              min="0"
              step="0.01"
              icon={IndianRupee}
            />
          </div>

          <div className="mt-5">
            <TextAreaField
              label="Professional bio"
              name="bio"
              value={form.bio}
              onChange={handleChange}
              placeholder="Write a short professional biography"
              rows={6}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Account information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              These details are provided by the account and verification system.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <InputField
              label="Email"
              name="email"
              value={profile?.email || ""}
              onChange={() => {}}
              disabled
              icon={Mail}
            />

            <InputField
              label="Medical registration number"
              name="medical_registration_number"
              value={
                profile?.medical_registration_number || ""
              }
              onChange={() => {}}
              disabled
              icon={ShieldCheck}
            />

            <InputField
              label="Verification status"
              name="verification_status"
              value={
                profile?.verification_status || ""
              }
              onChange={() => {}}
              disabled
              icon={BadgeCheck}
            />

            <InputField
              label="Profile ID"
              name="profile_id"
              value={
                profile?.id !== undefined &&
                profile?.id !== null
                  ? String(profile.id)
                  : ""
              }
              onChange={() => {}}
              disabled
              icon={Hospital}
            />
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending ? (
              <Loader2
                size={17}
                className="animate-spin"
              />
            ) : (
              <Save size={17} />
            )}

            {mutation.isPending
              ? "Saving..."
              : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}