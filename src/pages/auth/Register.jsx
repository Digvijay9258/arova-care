import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import api from "../../lib/api";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "PATIENT",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function getErrorMessage(error) {
    const data = error?.response?.data;

    if (!data) {
      if (error?.code === "ERR_NETWORK") {
        return "Unable to connect to ArovaCare server. Please make sure the backend is running.";
      }

      return "Unable to create your account. Please try again.";
    }

    if (typeof data === "string" && data.trim()) {
      return data;
    }

    if (data.detail) {
      return data.detail;
    }

    if (data.message) {
      return data.message;
    }

    if (Array.isArray(data.email) && data.email.length > 0) {
      return data.email[0];
    }

    if (Array.isArray(data.password) && data.password.length > 0) {
      return data.password[0];
    }

    if (Array.isArray(data.role) && data.role.length > 0) {
      return data.role[0];
    }

    const firstFieldError = Object.values(data).find(
      (value) => Array.isArray(value) && value.length > 0,
    );

    if (firstFieldError) {
      return firstFieldError[0];
    }

    return "Unable to create your account. Please check your details and try again.";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.firstName.trim()) {
      toast.error("Please enter your first name.");
      return;
    }

    if (!form.lastName.trim()) {
      toast.error("Please enter your last name.");
      return;
    }

    if (!form.email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    if (!form.password) {
      toast.error("Please create a password.");
      return;
    }

    if (form.password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!form.terms) {
      toast.error("Please accept the terms and conditions.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register/", {
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });

      toast.success(
        "Account created successfully. Please sign in.",
      );

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      console.error("ArovaCare registration error:", error);

      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-7">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-700 lg:hidden">
          <ShieldCheck size={24} />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-950">
          Create your account
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Join ArovaCare and keep your healthcare information organized
          and secure.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="First name"
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
            placeholder="First name"
            disabled={loading}
          />

          <InputField
            label="Last name"
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
            placeholder="Last name"
            disabled={loading}
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Email address
          </label>

          <div className="relative">
            <Mail
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 disabled:cursor-not-allowed disabled:bg-slate-50"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="role"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Account type
          </label>

          <select
            id="role"
            name="role"
            value={form.role}
            onChange={handleChange}
            disabled={loading}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 disabled:cursor-not-allowed disabled:bg-slate-50"
          >
            <option value="PATIENT">Patient</option>
            <option value="DOCTOR">Doctor</option>
          </select>
        </div>

        <PasswordField
          label="Password"
          name="password"
          value={form.password}
          onChange={handleChange}
          show={showPassword}
          onToggle={() => setShowPassword((previous) => !previous)}
          placeholder="At least 8 characters"
          disabled={loading}
        />

        <PasswordField
          label="Confirm password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          show={showConfirmPassword}
          onToggle={() =>
            setShowConfirmPassword((previous) => !previous)
          }
          placeholder="Repeat your password"
          disabled={loading}
        />

        <label className="flex cursor-pointer items-start gap-3 pt-1">
          <input
            type="checkbox"
            name="terms"
            checked={form.terms}
            onChange={handleChange}
            disabled={loading}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 disabled:cursor-not-allowed"
          />

          <span className="text-xs leading-5 text-slate-500">
            I agree to ArovaCare's{" "}
            <Link
              to="/terms"
              className="font-semibold text-teal-600 hover:text-teal-700"
            >
              terms of service
            </Link>{" "}
            and{" "}
            <Link
              to="/privacy-policy"
              className="font-semibold text-teal-600 hover:text-teal-700"
            >
              privacy policy
            </Link>
            .
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            "Creating account..."
          ) : (
            <>
              <Check size={17} />
              Create account
            </>
          )}
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-teal-600 hover:text-teal-700"
        >
          Sign in
        </Link>
      </p>

      <div className="mt-7 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <ShieldCheck
          size={18}
          className="mt-0.5 shrink-0 text-teal-600"
        />

        <p className="text-xs leading-5 text-slate-500">
          ArovaCare uses a privacy-first architecture to help protect
          healthcare information.
        </p>
      </div>
    </div>
  );
}

function InputField({
  label,
  name,
  value,
  onChange,
  placeholder,
  disabled,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <UserRound
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          id={name}
          name={name}
          type="text"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 disabled:cursor-not-allowed disabled:bg-slate-50"
        />
      </div>
    </div>
  );
}

function PasswordField({
  label,
  name,
  value,
  onChange,
  show,
  onToggle,
  placeholder,
  disabled,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          id={name}
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 disabled:cursor-not-allowed disabled:bg-slate-50"
        />

        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export default Register;