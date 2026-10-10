import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";

import {
  Activity,
  BadgeCheck,
  Bell,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  LayoutDashboard,
  Lock,
  Menu,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  User,
  Users,
  Wallet,
  X,
} from "lucide-react";

const navigationGroups = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Management",
    items: [
      {
        label: "Users",
        href: "/admin/users",
        icon: Users,
      },
      {
        label: "Doctors",
        href: "/admin/doctors",
        icon: Stethoscope,
      },
      {
         label: "Doctor Verification",
         path: "/admin/doctor-verification",
         icon: BadgeCheck,
      },
      {
        label: "Patients",
        href: "/admin/patients",
        icon: User,
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        label: "Appointments",
        href: "/admin/appointments",
        icon: Calendar,
      },
      {
        label: "Consultations",
        href: "/admin/consultations",
        icon: MessageSquare,
      },
    ],
  },
  {
    label: "Finance",
    items: [
      {
        label: "Revenue",
        href: "/admin/revenue",
        icon: Wallet,
      },
      {
        label: "Payments",
        href: "/admin/payments",
        icon: CreditCard,
      },
      {
        label: "Payment History",
        href: "/admin/payment-history",
        icon: Activity,
      },
    ],
  },
  {
    label: "Security",
    items: [
      {
        label: "Audit Logs",
        href: "/admin/audit-logs",
        icon: FileText,
      },
      {
        label: "Security",
        href: "/admin/security",
        icon: ShieldCheck,
      },
    ],
  },
];

function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  function toggleSidebar() {
    setSidebarCollapsed((current) => !current);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <div className="flex min-h-screen">
        {/* =====================================================
            SIDEBAR
        ====================================================== */}
        <aside
          className={[
            "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200 bg-white transition-transform duration-300",
            "lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
            sidebarCollapsed ? "lg:w-20" : "lg:w-64",
            mobileOpen ? "w-72 translate-x-0" : "-translate-x-full",
          ].join(" ")}
        >
          {/* Logo */}
          <div className="flex h-16 shrink-0 items-center border-b border-slate-100 px-4">
            <NavLink
              to="/admin/dashboard"
              onClick={closeMobileMenu}
              className="flex min-w-0 flex-1 items-center gap-3"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white">
                <span className="text-sm font-bold">A</span>
              </div>

              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-slate-950">
                    ArovaCare
                  </p>

                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Admin Console
                  </p>
                </div>
              )}
            </NavLink>

            {/* Mobile Close */}
            <button
              type="button"
              onClick={closeMobileMenu}
              aria-label="Close navigation"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            >
              <X size={18} />
            </button>

            {/* Desktop Collapse */}
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
              className="ml-2 hidden rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:block"
            >
              {sidebarCollapsed ? (
                <ChevronRight size={17} />
              ) : (
                <ChevronLeft size={17} />
              )}
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto px-3 py-5">
            {navigationGroups.map((group) => (
              <div
                key={group.label}
                className="mb-6"
              >
                {!sidebarCollapsed && (
                  <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {group.label}
                  </p>
                )}

                <nav className="space-y-1">
                  {group.items.map((item) => (
                    <AdminNavItem
                      key={item.href}
                      item={item}
                      collapsed={sidebarCollapsed}
                      onNavigate={closeMobileMenu}
                    />
                  ))}
                </nav>
              </div>
            ))}
          </div>

          {/* Security Information */}
          {!sidebarCollapsed && (
            <div className="border-t border-slate-100 p-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                    <Lock
                      size={15}
                      className="text-slate-500"
                    />
                  </div>

                  <p className="text-xs font-semibold text-slate-800">
                    Protected workspace
                  </p>
                </div>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Administrative access is restricted to authorized
                  platform activities.
                </p>
              </div>
            </div>
          )}

          {/* Admin Account */}
          <div className="border-t border-slate-100 p-3">
            <NavLink
              to="/admin/settings"
              onClick={closeMobileMenu}
              className={[
                "flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50",
                sidebarCollapsed ? "justify-center" : "",
              ].join(" ")}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
                <User size={16} />
              </div>

              {!sidebarCollapsed && (
                <>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      Administrator
                    </p>

                    <p className="truncate text-xs text-slate-400">
                      Platform Admin
                    </p>
                  </div>

                  <Settings
                    size={16}
                    className="text-slate-400"
                  />
                </>
              )}
            </NavLink>
          </div>
        </aside>

        {/* =====================================================
            MAIN AREA
        ====================================================== */}
        <div className="min-w-0 flex-1">
          {/* Header */}
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
            <div className="flex h-16 items-center gap-4 px-4 sm:px-6 lg:px-8">
              {/* Mobile Menu */}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 lg:hidden"
              >
                <Menu size={19} />
              </button>

              {/* Desktop Sidebar Toggle */}
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Toggle sidebar"
                className="hidden rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 lg:block"
              >
                {sidebarCollapsed ? (
                  <ChevronRight size={18} />
                ) : (
                  <ChevronLeft size={18} />
                )}
              </button>

              {/* Search */}
              <div className="hidden max-w-xl flex-1 md:block">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    placeholder="Search patients, doctors, appointments..."
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300 focus:bg-white"
                  />
                </div>
              </div>

              {/* Right Actions */}
              <div className="ml-auto flex items-center gap-2">
                {/* Mobile Search */}
                <button
                  type="button"
                  aria-label="Search"
                  className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 md:hidden"
                >
                  <Search size={18} />
                </button>

                {/* Notifications */}
                <button
                  type="button"
                  aria-label="Notifications"
                  className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50"
                >
                  <Bell size={18} />

                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-cyan-500" />
                </button>

                {/* Admin Profile */}
                <NavLink
                  to="/admin/settings"
                  className="hidden items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-50 sm:flex"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                    <User size={16} />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      Administrator
                    </p>

                    <p className="text-xs text-slate-400">
                      Admin account
                    </p>
                  </div>

                  <ChevronDown
                    size={14}
                    className="text-slate-400"
                  />
                </NavLink>
              </div>
            </div>
          </header>

          {/* Page */}
          <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

/* =============================================================
   NAVIGATION ITEM
============================================================= */

function AdminNavItem({
  item,
  collapsed,
  onNavigate,
}) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.href}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        [
          "group flex items-center rounded-lg text-sm font-medium transition",
          collapsed
            ? "justify-center px-2 py-3"
            : "gap-3 px-3 py-2.5",
          isActive
            ? "bg-slate-950 text-white"
            : "text-slate-600 hover:bg-slate-50 hover:text-slate-950",
        ].join(" ")
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={18}
            strokeWidth={isActive ? 2.3 : 2}
            className={
              isActive
                ? "text-cyan-300"
                : "text-slate-400 group-hover:text-slate-600"
            }
          />

          {!collapsed && (
            <span className="truncate">
              {item.label}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

export default AdminLayout;