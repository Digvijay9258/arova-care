import { Link, Outlet } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

function AuthLayout() {
  return (
    <div className="min-h-screen bg-slate-950">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden overflow-hidden lg:flex">
          <div className="absolute inset-0 bg-linear-to-br from-teal-950 via-slate-950 to-slate-950" />

          <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />

          <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
            <Link
              to="/"
              className="flex w-fit items-center gap-2 text-xl font-bold text-white"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600">
                <ShieldCheck size={21} />
              </span>

              <span>
                Arova<span className="text-teal-400">Care</span>
              </span>
            </Link>

            <div className="max-w-lg">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-3 py-1.5 text-sm font-medium text-teal-300">
                <ShieldCheck size={15} />
                Privacy-first healthcare
              </div>

              <h1 className="text-4xl font-bold leading-tight text-white xl:text-5xl">
                Your healthcare,
                <span className="block text-teal-400">
                  under your control.
                </span>
              </h1>

              <p className="mt-6 text-lg leading-8 text-slate-400">
                Securely manage appointments, medical records,
                consultations, prescriptions, and healthcare access
                through ArovaCare.
              </p>
            </div>

            <p className="text-sm text-slate-500">
              Secure digital healthcare platform
            </p>
          </div>
        </div>

        {/* Form panel */}
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-10">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <Link
                to="/"
                className="flex items-center gap-2 text-xl font-bold text-slate-950"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                  <ShieldCheck size={21} />
                </span>

                <span>
                  Arova<span className="text-teal-600">Care</span>
                </span>
              </Link>
            </div>

            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;