import React, { createElement, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import NotificationCenter from "../components/doctor/NotificationCenter";
import {
  Activity,
  BadgeCheck,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
  WalletCards,
  X,
} from "lucide-react";

const navigationGroups = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/doctor/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "Clinical workspace",
    items: [
      {
        label: "Appointments",
        path: "/doctor/appointments",
        icon: CalendarDays,
      },
      {
        label: "Patients",
        path: "/doctor/patients",
        icon: Users,
      },
      {
        label: "Consultations",
        path: "/doctor/consultations",
        icon: MessageSquareText,
      },
      {
        label: "Prescriptions",
        path: "/doctor/prescriptions",
        icon: FileText,
      },
      {
        label: "Verification",
        path: "/doctor/verification",
        icon: BadgeCheck,
      },
    ],
  },
  {
    title: "Financial",
    items: [
      {
        label: "Revenue & Earnings",
        path: "/doctor/revenue",
        icon: WalletCards,
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        label: "Settings",
        path: "/doctor/settings",
        icon: Settings,
      },
    ],
  },
];

const Icon = ({
  icon,
  size = 18,
  className = "",
}) =>
  createElement(icon, {
    size,
    className,
    strokeWidth: 1.8,
  });

function NavigationItem({
  item,
  collapsed,
  onNavigate,
}) {
  const location = useLocation();

  const isActive =
    location.pathname === item.path ||
    location.pathname.startsWith(`${item.path}/`);

  return (
    <NavLink
      to={item.path}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={`group relative flex items-center rounded-xl transition-all duration-200 ${
        collapsed
          ? "mx-auto h-11 w-11 justify-center"
          : "gap-3 px-3 py-2.5"
      } ${
        isActive
          ? "bg-teal-500/10 text-teal-300"
          : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
      }`}
    >
      {isActive && (
        <span className="absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-full bg-teal-400" />
      )}

      <span
        className={`flex shrink-0 items-center justify-center rounded-lg transition ${
          isActive
            ? "text-teal-300"
            : "text-slate-500 group-hover:text-slate-300"
        }`}
      >
        <Icon icon={item.icon} size={18} />
      </span>

      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate text-sm font-medium">
            {item.label}
          </span>

          {isActive && (
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
          )}
        </>
      )}
    </NavLink>
  );
}

export default function DoctorLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] =
    useState(false);

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [profileOpen, setProfileOpen] =
    useState(false);

  const location = useLocation();

  const currentPage = navigationGroups
    .flatMap((group) => group.items)
    .find(
      (item) =>
        location.pathname === item.path ||
        location.pathname.startsWith(`${item.path}/`)
    );

  const pageTitle =
    currentPage?.label || "Doctor Workspace";

  const closeMobile = () => {
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* =========================================================
          DESKTOP SIDEBAR
      ========================================================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden border-r border-slate-800 bg-slate-950 transition-all duration-300 lg:flex lg:flex-col ${
          sidebarCollapsed ? "w-20" : "w-72"
        }`}
      >
        {/* Logo */}
        <div
          className={`flex h-20 shrink-0 items-center border-b border-slate-800 ${
            sidebarCollapsed
              ? "justify-center px-3"
              : "px-5"
          }`}
        >
          <Link
            to="/doctor/dashboard"
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-500/20 bg-teal-500/10">
              <Stethoscope
                size={21}
                className="text-teal-300"
              />
            </div>

            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-base font-semibold tracking-tight text-white">
                  ArovaCare
                </p>

                <p className="truncate text-[11px] font-medium uppercase tracking-[0.16em] text-slate-600">
                  Doctor Portal
                </p>
              </div>
            )}
          </Link>
        </div>

        {/* Doctor Identity */}
        {!sidebarCollapsed && (
          <div className="border-b border-slate-800 p-4">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-teal-300">
                <UserRound size={18} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-200">
                  Doctor Account
                </p>

                <div className="mt-1 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                  <span className="text-[11px] text-slate-500">
                    Professional workspace
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <div className="space-y-6">
            {navigationGroups.map((group) => (
              <div key={group.title}>
                {!sidebarCollapsed && (
                  <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
                    {group.title}
                  </p>
                )}

                <div className="space-y-1">
                  {group.items.map((item) => (
                    <NavigationItem
                      key={item.path}
                      item={item}
                      collapsed={sidebarCollapsed}
                      onNavigate={closeMobile}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </nav>

        {/* Security */}
        {!sidebarCollapsed && (
          <div className="border-t border-slate-800 p-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-3">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  size={15}
                  className="text-teal-300"
                />

                <span className="text-xs font-medium text-slate-300">
                  Secure workspace
                </span>
              </div>

              <p className="mt-2 text-[11px] leading-5 text-slate-600">
                Patient information and clinical activity are
                protected by access-controlled workflows.
              </p>
            </div>
          </div>
        )}

        {/* Collapse */}
        <div
          className={`border-t border-slate-800 p-3 ${
            sidebarCollapsed ? "flex justify-center" : ""
          }`}
        >
          <button
            type="button"
            onClick={() =>
              setSidebarCollapsed((value) => !value)
            }
            title={
              sidebarCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-800 text-slate-500 transition hover:border-slate-700 hover:bg-slate-900 hover:text-slate-200"
          >
            {sidebarCollapsed ? (
              <ChevronRight size={17} />
            ) : (
              <>
                <ChevronLeft size={17} />

                <span className="text-xs font-medium">
                  Collapse menu
                </span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* =========================================================
          MOBILE SIDEBAR OVERLAY
      ========================================================= */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* =========================================================
          MOBILE SIDEBAR
      ========================================================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-80 max-w-[88vw] flex-col border-r border-slate-800 bg-slate-950 transition-transform duration-300 lg:hidden ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        {/* Mobile Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-800 px-5">
          <Link
            to="/doctor/dashboard"
            onClick={closeMobile}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-500/20 bg-teal-500/10">
              <Stethoscope
                size={21}
                className="text-teal-300"
              />
            </div>

            <div>
              <p className="text-base font-semibold text-white">
                ArovaCare
              </p>

              <p className="text-[11px] uppercase tracking-[0.16em] text-slate-600">
                Doctor Portal
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={closeMobile}
            aria-label="Close navigation"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-900 hover:text-white"
          >
            <X size={19} />
          </button>
        </div>

        {/* Mobile Doctor Identity */}
        <div className="border-b border-slate-800 p-4">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-teal-300">
              <UserRound size={18} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-200">
                Doctor Account
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                Professional workspace
              </p>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <div className="space-y-6">
            {navigationGroups.map((group) => (
              <div key={group.title}>
                <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
                  {group.title}
                </p>

                <div className="space-y-1">
                  {group.items.map((item) => (
                    <NavigationItem
                      key={item.path}
                      item={item}
                      collapsed={false}
                      onNavigate={closeMobile}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </nav>

        {/* Mobile Security */}
        <div className="border-t border-slate-800 p-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-3">
            <div className="flex items-center gap-2">
              <ShieldCheck
                size={15}
                className="text-teal-300"
              />

              <span className="text-xs font-medium text-slate-300">
                Secure workspace
              </span>
            </div>

            <p className="mt-2 text-[11px] leading-5 text-slate-600">
              Patient information is protected by
              access-controlled workflows.
            </p>
          </div>
        </div>
      </aside>

      {/* =========================================================
          MAIN AREA
      ========================================================= */}
      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarCollapsed
            ? "lg:pl-20"
            : "lg:pl-72"
        }`}
      >
        {/* =======================================================
            TOP HEADER
        ======================================================= */}
        <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl">
          <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            {/* Left */}
            <div className="flex min-w-0 items-center gap-3">
              {/* Mobile Menu */}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:text-white lg:hidden"
              >
                <Menu size={19} />
              </button>

              <div className="min-w-0">
                <p className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600 sm:block">
                  Doctor workspace
                </p>

                <h1 className="truncate text-lg font-semibold text-white sm:text-xl">
                  {pageTitle}
                </h1>
              </div>
            </div>

            {/* Right */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {/* Search */}
              <button
                type="button"
                aria-label="Search"
                className="hidden h-10 items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 text-slate-500 transition hover:border-slate-700 hover:text-slate-300 md:flex"
              >
                <Search size={16} />

                <span className="text-xs">
                  Search
                </span>

                <span className="ml-2 rounded-md border border-slate-700 px-1.5 py-0.5 text-[9px] text-slate-600">
                  /
                </span>
              </button>

              {/* Notifications */}
              <NotificationCenter />

              {/* Profile */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setProfileOpen((value) => !value)
                  }
                  aria-expanded={profileOpen}
                  className="flex h-10 items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-2 transition hover:border-slate-700 sm:px-3"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-500/10 text-teal-300">
                    <UserRound size={15} />
                  </span>

                  <span className="hidden max-w-28 truncate text-xs font-medium text-slate-300 sm:block">
                    Doctor
                  </span>

                  <ChevronDown
                    size={14}
                    className={`hidden text-slate-600 transition sm:block ${
                      profileOpen
                        ? "rotate-180"
                        : ""
                    }`}
                  />
                </button>

                {profileOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close profile menu"
                      onClick={() =>
                        setProfileOpen(false)
                      }
                      className="fixed inset-0 z-40 cursor-default"
                    />

                    <div className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl shadow-black/40">
                      {/* Profile Header */}
                      <div className="border-b border-slate-800 p-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-300">
                            <UserRound size={18} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white">
                              Doctor Account
                            </p>

                            <p className="truncate text-xs text-slate-600">
                              Professional profile
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Profile Actions */}
                      <div className="p-2">
                        <Link
                          to="/doctor/settings"
                          onClick={() =>
                            setProfileOpen(false)
                          }
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400 transition hover:bg-slate-900 hover:text-white"
                        >
                          <Settings size={16} />
                          Account settings
                        </Link>

                        <button
                          type="button"
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400 transition hover:bg-slate-900 hover:text-red-300"
                        >
                          <LogOut size={16} />
                          Sign out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* =======================================================
            PAGE CONTENT
        ======================================================= */}
        <main className="min-h-[calc(100vh-5rem)]">
          <Outlet />
        </main>

        {/* =======================================================
            FOOTER
        ======================================================= */}
        <footer className="border-t border-slate-800 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Activity size={13} />

              <span>
                ArovaCare Doctor Portal
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <span>
                Secure clinical workspace
              </span>

              <span>•</span>

              <span>
                Privacy controlled
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
