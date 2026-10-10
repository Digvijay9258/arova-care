import { useState } from "react";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

function DashboardLayout({
  role,
  userName,
  userEmail,
  navigation,
  accent = "teal",
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const accentClasses = {
    teal: {
      active: "bg-teal-50 text-teal-700",
      icon: "text-teal-600",
      avatar: "bg-teal-600",
      button: "bg-teal-600 hover:bg-teal-700",
    },
    blue: {
      active: "bg-blue-50 text-blue-700",
      icon: "text-blue-600",
      avatar: "bg-blue-600",
      button: "bg-blue-600 hover:bg-blue-700",
    },
    slate: {
      active: "bg-slate-100 text-slate-900",
      icon: "text-slate-700",
      avatar: "bg-slate-800",
      button: "bg-slate-800 hover:bg-slate-900",
    },
  };

  const theme = accentClasses[accent] || accentClasses.teal;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <Link
            to="/"
            className="flex items-center gap-3"
            onClick={() => setSidebarOpen(false)}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
              <ShieldCheck size={21} />
            </span>

            <div>
              <p className="text-lg font-bold tracking-tight text-slate-950">
                Arova<span className="text-teal-600">Care</span>
              </p>

              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Healthcare
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* User mini profile */}
        <div className="border-b border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${theme.avatar}`}
            >
              {getInitials(userName)}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {userName}
              </p>

              <p className="truncate text-xs text-slate-500">
                {role}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <div className="space-y-1">
            {navigation.map((item) => {
              if (item.divider) {
                return (
                  <div
                    key={item.label}
                    className="my-5 border-t border-slate-100 pt-5"
                  >
                    <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {item.label}
                    </p>
                  </div>
                );
              }

              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? theme.active
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`
                  }
                >
                  {Icon && (
                    <Icon
                      size={18}
                      strokeWidth={1.8}
                      className="shrink-0"
                    />
                  )}

                  <span className="flex-1">
                    {item.label}
                  </span>

                  {item.badge && (
                    <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Sidebar bottom */}
        <div className="border-t border-slate-100 p-4">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            <LogOut size={18} />
            Sign out
          </Link>
        </div>
      </aside>

      {/* Main area */}
      <div className="lg:pl-72">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2.5 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
              <Search
                size={17}
                className="text-slate-400"
              />

              <input
                type="text"
                placeholder="Search..."
                className="w-44 bg-transparent text-sm outline-none placeholder:text-slate-400"
              />

              <span className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                /
              </span>
            </div>

            <div className="md:hidden">
              <p className="text-sm font-bold text-slate-900">
                Arova<span className="text-teal-600">Care</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {/* Notifications */}
            <button
              type="button"
              className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <Bell size={19} />

              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-teal-500 ring-2 ring-white" />
            </button>

            <div className="hidden h-7 w-px bg-slate-200 sm:block" />

            {/* Profile */}
            <button
              type="button"
              className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-slate-50"
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white ${theme.avatar}`}
              >
                {getInitials(userName)}
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-32 truncate text-sm font-semibold text-slate-800">
                  {userName}
                </p>

                <p className="text-xs text-slate-400">
                  {userEmail}
                </p>
              </div>

              <ChevronDown
                size={15}
                className="hidden text-slate-400 sm:block"
              />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="min-h-[calc(100vh-5rem)] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "AR";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default DashboardLayout;