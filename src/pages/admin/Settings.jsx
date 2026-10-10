import {
  Bell,
  Database,
  Globe,
  LockKeyhole,
  Save,
  Settings as SettingsIcon,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";

function AdminSettings() {
  const [platformName, setPlatformName] = useState("ArovaCare");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);

  const handleSave = () => {
    // Backend integration will be added later.
    alert("Settings saved locally. Backend integration will be added later.");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
          <SettingsIcon size={14} />
          Platform configuration
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Manage ArovaCare platform configuration, notifications, and
          administrative preferences.
        </p>
      </section>

      {/* Platform */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <Globe size={19} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-950">
                Platform settings
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                General configuration for the platform.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <label
              htmlFor="platform-name"
              className="text-sm font-medium text-slate-800"
            >
              Platform name
            </label>

            <input
              id="platform-name"
              type="text"
              value={platformName}
              onChange={(event) => setPlatformName(event.target.value)}
              className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white sm:max-w-xl"
            />
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <Bell size={19} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-950">
                Notifications
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Configure administrative notifications.
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          <SettingToggle
            title="Email notifications"
            description="Receive important platform notifications by email."
            enabled={emailNotifications}
            onChange={setEmailNotifications}
          />

          <SettingToggle
            title="Security alerts"
            description="Receive notifications for important security events."
            enabled={securityAlerts}
            onChange={setSecurityAlerts}
          />
        </div>
      </section>

      {/* Maintenance */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <Database size={19} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-950">
                System maintenance
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Control platform maintenance state.
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          <SettingToggle
            title="Maintenance mode"
            description="Temporarily restrict normal platform access during maintenance."
            enabled={maintenanceMode}
            onChange={setMaintenanceMode}
            warning
          />
        </div>
      </section>

      {/* Security */}
      <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
            <ShieldCheck size={19} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-blue-900">
              Security configuration
            </h2>

            <p className="mt-1 text-xs leading-5 text-blue-800">
              Authentication secrets, database credentials, API keys, and
              other sensitive configuration should be managed through
              environment variables or a secure secret-management system.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-blue-700">
              <LockKeyhole size={14} />
              Sensitive credentials are not editable here
            </div>
          </div>
        </div>
      </section>

      {/* Save */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <Save size={16} />
          Save settings
        </button>
      </div>
    </div>
  );
}

function SettingToggle({
  title,
  description,
  enabled,
  onChange,
  warning = false,
}) {
  return (
    <div className="flex items-center justify-between gap-5 p-5 sm:p-6">
      <div>
        <h3
          className={`text-sm font-semibold ${
            warning ? "text-amber-900" : "text-slate-900"
          }`}
        >
          {title}
        </h3>

        <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onChange(!enabled)}
        aria-pressed={enabled}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          enabled ? "bg-slate-900" : "bg-slate-200"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
            enabled ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

export default AdminSettings;