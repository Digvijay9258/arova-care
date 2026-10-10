import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function getErrorMessage(error) {
    const data = error?.response?.data;

    if (typeof data === "string" && data.trim()) {
      return data;
    }

    if (data?.detail) {
      return data.detail;
    }

    if (data?.message) {
      return data.message;
    }

    if (data?.non_field_errors?.length) {
      return data.non_field_errors[0];
    }

    if (data?.email?.length) {
      return data.email[0];
    }

    if (data?.password?.length) {
      return data.password[0];
    }

    if (error?.code === "ERR_NETWORK") {
      return "Unable to connect to ArovaCare server. Please make sure the backend is running.";
    }

    return "Unable to sign in. Please check your credentials and try again.";
  }

  function getDashboardPath(user) {
    if (user?.role === "PATIENT") {
      return "/patient/dashboard";
    }

    if (user?.role === "DOCTOR") {
      return "/doctor/dashboard";
    }

    if (user?.role === "ADMIN") {
      return "/admin/dashboard";
    }

    return "/";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    if (!form.password) {
      toast.error("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const result = await login({
        email: form.email.trim(),
        password: form.password,
      });

      const user = result?.user;

      toast.success("Signed in successfully.");

      const requestedPath = location.state?.from;

      if (
        requestedPath &&
        requestedPath !== "/login" &&
        requestedPath !== "/register"
      ) {
        navigate(requestedPath, {
          replace: true,
        });

        return;
      }

      navigate(getDashboardPath(user), {
        replace: true,
      });
    } catch (error) {
      console.error("ArovaCare login error:", error);

      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-8">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-700 lg:hidden">
          <ShieldCheck size={24} />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-950">
          Welcome back
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Sign in to securely access your ArovaCare account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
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
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 disabled:cursor-not-allowed disabled:bg-slate-50"
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-slate-700"
            >
              Password
            </label>

            <button
              type="button"
              onClick={() =>
                toast.info(
                  "Password recovery will be connected in the account recovery phase.",
                )
              }
              className="text-xs font-semibold text-teal-600 transition hover:text-teal-700"
            >
              Forgot password?
            </button>
          </div>

          <div className="relative">
            <LockKeyhole
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 disabled:cursor-not-allowed disabled:bg-slate-50"
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword((previous) => !previous)
              }
              disabled={loading}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-500">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-semibold text-teal-600 hover:text-teal-700"
        >
          Create an account
        </Link>
      </p>

      <div className="mt-8 flex items-start gap-3 rounded-xl border border-teal-100 bg-teal-50 p-4">
        <ShieldCheck
          size={18}
          className="mt-0.5 shrink-0 text-teal-600"
        />

        <p className="text-xs leading-5 text-teal-800">
          Your healthcare information is designed to be protected
          through ArovaCare's privacy-first security architecture.
        </p>
      </div>
    </div>
  );
}

export default Login;