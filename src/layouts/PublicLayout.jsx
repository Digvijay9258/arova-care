import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  ChevronDown,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";

const navigation = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services" },
  { label: "Features", to: "/features" },
  { label: "Security", to: "/security" },
  { label: "For Doctors", to: "/for-doctors" },
  { label: "About", to: "/about" },
];

function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="flex items-center gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm shadow-teal-600/20">
              <ShieldCheck size={21} strokeWidth={2.2} />
            </span>

            <span className="text-xl font-bold tracking-tight text-slate-950">
              Arova<span className="text-teal-600">Care</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `text-sm font-medium transition ${
                    isActive
                      ? "text-teal-700"
                      : "text-slate-600 hover:text-teal-600"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 sm:flex">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
            >
              Sign in
            </Link>

            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 transition hover:bg-teal-700"
            >
              Get started
              <ChevronDown
                size={15}
                className="-rotate-90"
              />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((current) => !current)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 lg:hidden"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white lg:hidden">
            <div className="mx-auto max-w-7xl px-5 py-4 sm:px-6">
              <nav className="flex flex-col">
                {navigation.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={closeMobileMenu}
                    className={({ isActive }) =>
                      `rounded-xl px-3 py-3 text-sm font-medium transition ${
                        isActive
                          ? "bg-teal-50 text-teal-700"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Sign in
                </Link>

                <Link
                  to="/register"
                  onClick={closeMobileMenu}
                  className="rounded-xl bg-teal-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-teal-700"
                >
                  Get started
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <Link
                to="/"
                className="inline-flex items-center gap-3"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
                  <ShieldCheck size={18} />
                </span>

                <span className="text-lg font-bold tracking-tight text-slate-950">
                  Arova<span className="text-teal-600">Care</span>
                </span>
              </Link>

              <p className="mt-4 max-w-md text-sm leading-6 text-slate-500">
                A privacy-focused healthcare platform designed to
                connect patients and doctors through secure digital
                healthcare workflows.
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-950">
                Platform
              </p>

              <div className="mt-4 flex flex-col gap-3">
                <Link
                  to="/services"
                  className="text-sm text-slate-500 transition hover:text-teal-600"
                >
                  Our Services
                </Link>

                <Link
                  to="/features"
                  className="text-sm text-slate-500 transition hover:text-teal-600"
                >
                  Our Features
                </Link>

                <Link
                  to="/security"
                  className="text-sm text-slate-500 transition hover:text-teal-600"
                >
                  Security & Privacy
                </Link>

                <Link
                  to="/for-doctors"
                  className="text-sm text-slate-500 transition hover:text-teal-600"
                >
                  For Doctors
                </Link>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-950">
                Company
              </p>

              <div className="mt-4 flex flex-col gap-3">
                <Link
                  to="/about"
                  className="text-sm text-slate-500 transition hover:text-teal-600"
                >
                  About ArovaCare
                </Link>

                <Link
                  to="/privacy-policy"
                  className="text-sm text-slate-500 transition hover:text-teal-600"
                >
                  Privacy Policy
                </Link>

                <Link
                  to="/terms"
                  className="text-sm text-slate-500 transition hover:text-teal-600"
                >
                  Terms & Conditions
                </Link>

                <Link
                  to="/register"
                  className="text-sm text-slate-500 transition hover:text-teal-600"
                >
                  Create an account
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} ArovaCare. All rights
              reserved.
            </p>

            <p>
              Privacy-first healthcare · Secure digital workflows
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;