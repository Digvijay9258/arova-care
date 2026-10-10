import {
  createElement,
  useEffect,
  useState,
} from "react";
import { Link } from "react-router-dom";

import {
  Bell,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  LogOut,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import {
  getPatientProfile,
  updatePatientProfile,
} from "../../services/patients";
import { useAuth } from "../../context/AuthContext";

function splitFullName(fullName = "") {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return {
      firstName: "",
      lastName: "",
    };
  }

  if (parts.length === 1) {
    return {
      firstName: parts[0],
      lastName: "",
    };
  }

  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

function PatientSettings() {
  const { logout } = useAuth();

  const [activeSection, setActiveSection] = useState("profile");
  const [showPassword, setShowPassword] = useState(false);

  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");

  const loadProfile = async () => {
    setLoadingProfile(true);
    setProfileError("");

    try {
      const profile = await getPatientProfile();

      const name = splitFullName(profile?.full_name);

      setProfileData({
        firstName: name.firstName,
        lastName: name.lastName,
        email: profile?.email || "",
        phone: profile?.phone || "",
      });
    } catch (error) {
      console.error(
        "ArovaCare patient profile error:",
        error,
      );

      setProfileError(
        "Unable to load your profile information.",
      );
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfileData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    const fullName = [
      profileData.firstName.trim(),
      profileData.lastName.trim(),
    ]
      .filter(Boolean)
      .join(" ");

    if (!fullName) {
      toast.error("Please enter your name.");
      return;
    }

    setSavingProfile(true);
    setProfileError("");

    try {
      const updatedProfile = await updatePatientProfile({
        full_name: fullName,
        phone: profileData.phone.trim(),
      });

      const name = splitFullName(
        updatedProfile?.full_name || fullName,
      );

      setProfileData((current) => ({
        ...current,
        firstName: name.firstName,
        lastName: name.lastName,
        email:
          updatedProfile?.email || current.email,
        phone:
          updatedProfile?.phone || "",
      }));

      toast.success("Profile updated successfully.");
    } catch (error) {
      console.error(
        "ArovaCare profile update error:",
        error,
      );

      const backendMessage =
        error?.response?.data?.detail ||
        error?.response?.data?.full_name?.[0] ||
        error?.response?.data?.phone?.[0];

      setProfileError(
        backendMessage ||
          "Unable to save your profile changes.",
      );

      toast.error(
        backendMessage ||
          "Unable to save your profile changes.",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = (event) => {
    event.preventDefault();

    toast.info(
      "Password management is not yet connected to the available patient API.",
    );
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error(
        "ArovaCare logout error:",
        error,
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}
      <section>
        <p className="text-sm font-medium text-teal-600">
          Patient portal
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Manage your profile, account security, notifications, and
          healthcare access preferences.
        </p>
      </section>

      {/* Settings layout */}
      <section className="grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Sidebar */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-2">
          <SettingsNavigation
            icon={UserRound}
            label="Profile"
            active={activeSection === "profile"}
            onClick={() => setActiveSection("profile")}
          />

          <SettingsNavigation
            icon={LockKeyhole}
            label="Security"
            active={activeSection === "security"}
            onClick={() => setActiveSection("security")}
          />

          <SettingsNavigation
            icon={Bell}
            label="Notifications"
            active={activeSection === "notifications"}
            onClick={() => setActiveSection("notifications")}
          />

          <SettingsNavigation
            icon={ShieldCheck}
            label="Privacy & access"
            active={activeSection === "privacy"}
            onClick={() => setActiveSection("privacy")}
          />
        </aside>

        {/* Content */}
        <div className="space-y-6">
          {activeSection === "profile" && (
            <ProfileSection
              profileData={profileData}
              onChange={handleProfileChange}
              onSubmit={handleProfileSubmit}
              loading={loadingProfile}
              saving={savingProfile}
              error={profileError}
              onRetry={loadProfile}
            />
          )}

          {activeSection === "security" && (
            <SecuritySection
              passwordData={passwordData}
              onChange={handlePasswordChange}
              onSubmit={handlePasswordSubmit}
              showPassword={showPassword}
              onTogglePassword={() =>
                setShowPassword((current) => !current)
              }
            />
          )}

          {activeSection === "notifications" && (
            <NotificationsSection />
          )}

          {activeSection === "privacy" && (
            <PrivacySection />
          )}
        </div>
      </section>

      {/* Account actions */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-semibold text-slate-950">
            Account actions
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage your current ArovaCare account session.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          <AccountAction
            icon={LogOut}
            title="Sign out"
            description="Sign out from your current ArovaCare account."
            danger
            onClick={handleLogout}
          />

          <Link
            to="/patient/dashboard"
            className="group flex items-center gap-4 px-6 py-4 transition hover:bg-slate-50"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-500 transition group-hover:bg-teal-50 group-hover:text-teal-600">
              <UserRound size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-800">
                Return to dashboard
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                Go back to your patient dashboard.
              </p>
            </div>

            <ChevronRight
              size={17}
              className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"
            />
          </Link>
        </div>
      </section>
    </div>
  );
}

function SettingsNavigation({
  icon,
  label,
  active,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition",
        active
          ? "bg-teal-50 text-teal-700"
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
      ].join(" ")}
    >
      {createElement(icon, {
        size: 17,
        strokeWidth: 1.9,
      })}

      <span>{label}</span>
    </button>
  );
}

function ProfileSection({
  profileData,
  onChange,
  onSubmit,
  loading,
  saving,
  error,
  onRetry,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white">
      <SectionHeader
        icon={UserRound}
        title="Profile information"
        description="Manage the personal information associated with your ArovaCare account."
      />

      {error && (
        <div className="mx-6 mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={onRetry}
              className="text-sm font-semibold text-red-700 hover:text-red-800"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className="space-y-6 p-6"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="First name"
            name="firstName"
            value={profileData.firstName}
            onChange={onChange}
            placeholder="Enter your first name"
            disabled={loading}
          />

          <FormField
            label="Last name"
            name="lastName"
            value={profileData.lastName}
            onChange={onChange}
            placeholder="Enter your last name"
            disabled={loading}
          />
        </div>

        <FormField
          label="Email address"
          name="email"
          type="email"
          value={profileData.email}
          onChange={() => {}}
          placeholder="Your account email"
          disabled
        />

        <FormField
          label="Phone number"
          name="phone"
          type="tel"
          value={profileData.phone}
          onChange={onChange}
          placeholder="Enter your phone number"
          disabled={loading}
        />

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex gap-3">
            <Mail
              size={18}
              className="mt-0.5 shrink-0 text-slate-500"
            />

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Account email
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                Your email address may be used for account
                authentication and important ArovaCare notifications.
              </p>
            </div>
          </div>
        </div>

        <FormActions
          label={saving ? "Saving…" : "Save changes"}
          disabled={loading || saving}
        />
      </form>
    </section>
  );
}

function SecuritySection({
  passwordData,
  onChange,
  onSubmit,
  showPassword,
  onTogglePassword,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white">
      <SectionHeader
        icon={LockKeyhole}
        title="Security"
        description="Protect your ArovaCare account and healthcare information."
      />

      <div className="space-y-6 p-6">
        <div className="rounded-xl border border-teal-100 bg-teal-50 p-4">
          <div className="flex gap-3">
            <ShieldCheck
              size={19}
              className="mt-0.5 shrink-0 text-teal-600"
            />

            <div>
              <p className="text-sm font-semibold text-slate-900">
                Keep your account secure
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-600">
                Use a strong password and never share your login
                credentials with anyone.
              </p>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Change password
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Update your password to keep your account protected.
            </p>
          </div>

          <form
            onSubmit={onSubmit}
            className="space-y-5"
          >
            <PasswordField
              label="Current password"
              name="currentPassword"
              value={passwordData.currentPassword}
              onChange={onChange}
              showPassword={showPassword}
              onTogglePassword={onTogglePassword}
              placeholder="Enter your current password"
            />

            <PasswordField
              label="New password"
              name="newPassword"
              value={passwordData.newPassword}
              onChange={onChange}
              showPassword={showPassword}
              onTogglePassword={onTogglePassword}
              placeholder="Enter a new password"
            />

            <PasswordField
              label="Confirm new password"
              name="confirmPassword"
              value={passwordData.confirmPassword}
              onChange={onChange}
              showPassword={showPassword}
              onTogglePassword={onTogglePassword}
              placeholder="Confirm your new password"
            />

            <FormActions label="Update password" />
          </form>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-sm font-semibold text-slate-900">
            Active sessions
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Your active account sessions are protected by ArovaCare's
            security controls.
          </p>

          <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
              <ShieldCheck size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-800">
                Current session
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                This device
              </p>
            </div>

            <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-700">
              Active
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function NotificationsSection() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white">
      <SectionHeader
        icon={Bell}
        title="Notification preferences"
        description="Choose which types of account and healthcare updates you want to receive."
      />

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
        <p className="text-sm font-semibold text-slate-800">
          Notification preferences are not connected yet
        </p>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          The currently available patient API does not expose notification
          preference storage, so these controls are not presented as
          persisted settings.
        </p>
      </div>
    </section>
  );
}

function PrivacySection() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white">
      <SectionHeader
        icon={ShieldCheck}
        title="Privacy & access"
        description="Review how your healthcare information is protected and accessed."
      />

      <div className="space-y-4 p-6">
        <PrivacyRow
          icon={ShieldCheck}
          title="Healthcare access"
          description="Healthcare information should only be accessible through authorized account and care workflows."
        />

        <PrivacyRow
          icon={KeyRound}
          title="Account authentication"
          description="Your account uses authenticated sessions to protect access to healthcare features."
        />

        <PrivacyRow
          icon={LockKeyhole}
          title="Security controls"
          description="ArovaCare applies account and session security controls to protect authenticated access."
        />

        <PrivacyRow
          icon={Phone}
          title="Emergency information"
          description="Review your emergency card separately to keep essential emergency information current."
        />
      </div>

      <div className="border-t border-slate-100 px-6 py-5">
        <Link
          to="/patient/emergency-card"
          className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 transition hover:text-teal-700"
        >
          Manage emergency card
          <ChevronRight size={15} />
        </Link>
      </div>
    </section>
  );
}

function SectionHeader({
  icon,
  title,
  description,
}) {
  return (
    <div className="flex items-start gap-4 border-b border-slate-100 px-6 py-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
        {createElement(icon, {
          size: 19,
          strokeWidth: 1.9,
        })}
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
  );
}

function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  disabled = false,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
      />
    </div>
  );
}

function PasswordField({
  label,
  name,
  value,
  onChange,
  showPassword,
  onTogglePassword,
  placeholder,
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
        <input
          id={name}
          name={name}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 pr-11 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10"
        />

        <button
          type="button"
          onClick={onTogglePassword}
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label={
            showPassword
              ? "Hide password"
              : "Show password"
          }
        >
          {showPassword ? (
            <EyeOff size={16} />
          ) : (
            <Eye size={16} />
          )}
        </button>
      </div>
    </div>
  );
}

function FormActions({
  label = "Save changes",
  disabled = false,
}) {
  return (
    <div className="flex justify-end border-t border-slate-100 pt-5">
      <button
        type="submit"
        disabled={disabled}
        className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Save size={16} />
        {label}
      </button>
    </div>
  );
}

function PrivacyRow({
  icon,
  title,
  description,
}) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-slate-200 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
        {createElement(icon, {
          size: 18,
        })}
      </div>

      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-800">
          {title}
        </p>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function AccountAction({
  icon,
  title,
  description,
  danger = false,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-4 px-6 py-4 text-left transition hover:bg-slate-50"
    >
      <div
        className={[
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          danger
            ? "bg-red-50 text-red-500"
            : "bg-slate-50 text-slate-500",
        ].join(" ")}
      >
        {createElement(icon, {
          size: 18,
        })}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={[
            "text-sm font-semibold",
            danger
              ? "text-red-600"
              : "text-slate-800",
          ].join(" ")}
        >
          {title}
        </p>

        <p className="mt-0.5 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <ChevronRight
        size={17}
        className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"
      />
    </button>
  );
}

export default PatientSettings;