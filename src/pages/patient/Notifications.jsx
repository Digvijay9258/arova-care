import {
  createElement,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link } from "react-router-dom";

import {
  Bell,
  CalendarDays,
  CheckCheck,
  ChevronRight,
  Clock3,
  Filter,
  HeartPulse,
  Info,
  MessageCircle,
  Pill,
  Search,
  ShieldCheck,
  Stethoscope,
  Trash2,
} from "lucide-react";

import {
  deleteNotification,
  getPatientNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../../services/notifications";

function PatientNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [notificationFilter, setNotificationFilter] =
    useState("All notifications");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [markingAllRead, setMarkingAllRead] = useState(false);
  const [processingIds, setProcessingIds] = useState([]);

  const loadNotifications = async () => {
    setLoading(true);
    setError("");

    try {
      const [notificationData, unreadData] =
        await Promise.all([
          getPatientNotifications(),
          getUnreadNotificationCount(),
        ]);

      setNotifications(
        Array.isArray(notificationData)
          ? notificationData
          : notificationData?.results || [],
      );

      setUnreadCount(
        Number(unreadData?.unread_count || 0),
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.detail ||
          "Unable to load notifications right now.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const filteredNotifications = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return notifications.filter((notification) => {
      const matchesSearch =
        !search ||
        notification.title
          ?.toLowerCase()
          .includes(search) ||
        notification.message
          ?.toLowerCase()
          .includes(search);

      const matchesFilter =
        notificationFilter === "All notifications" ||
        notification.notification_type ===
          notificationFilter;

      return matchesSearch && matchesFilter;
    });
  }, [
    notifications,
    searchTerm,
    notificationFilter,
  ]);

  const healthcareUpdateCount = useMemo(
    () =>
      notifications.filter((notification) =>
        [
          "Appointment",
          "Consultation",
          "Prescription",
        ].includes(notification.notification_type),
      ).length,
    [notifications],
  );

  const handleMarkAsRead = async (notificationId) => {
    if (processingIds.includes(notificationId)) {
      return;
    }

    setProcessingIds((current) => [
      ...current,
      notificationId,
    ]);

    try {
      const updatedNotification =
        await markNotificationAsRead(notificationId);

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId
            ? {
                ...notification,
                ...updatedNotification,
                is_read: true,
              }
            : notification,
        ),
      );

      setUnreadCount((current) =>
        Math.max(0, current - 1),
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.detail ||
          "Unable to mark this notification as read.",
      );
    } finally {
      setProcessingIds((current) =>
        current.filter((id) => id !== notificationId),
      );
    }
  };

  const handleMarkAllAsRead = async () => {
    if (markingAllRead || unreadCount === 0) {
      return;
    }

    setMarkingAllRead(true);
    setError("");

    try {
      await markAllNotificationsAsRead();

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          is_read: true,
          read_at:
            notification.read_at ||
            new Date().toISOString(),
        })),
      );

      setUnreadCount(0);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.detail ||
          "Unable to mark all notifications as read.",
      );
    } finally {
      setMarkingAllRead(false);
    }
  };

  const handleDelete = async (notificationId) => {
    if (processingIds.includes(notificationId)) {
      return;
    }

    const notification = notifications.find(
      (item) => item.id === notificationId,
    );

    setProcessingIds((current) => [
      ...current,
      notificationId,
    ]);

    try {
      await deleteNotification(notificationId);

      setNotifications((current) =>
        current.filter(
          (item) => item.id !== notificationId,
        ),
      );

      if (notification && !notification.is_read) {
        setUnreadCount((current) =>
          Math.max(0, current - 1),
        );
      }
    } catch (requestError) {
      setError(
        requestError?.response?.data?.detail ||
          "Unable to delete this notification.",
      );
    } finally {
      setProcessingIds((current) =>
        current.filter((id) => id !== notificationId),
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-teal-600">
            Patient portal
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Notifications
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Stay informed about appointments, consultations,
            prescriptions, messages, and important account updates.
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAllAsRead}
          disabled={
            markingAllRead || unreadCount === 0
          }
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCheck size={17} />

          {markingAllRead
            ? "Marking..."
            : "Mark all as read"}
        </button>
      </section>

      {/* Error */}
      {error && (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={loadNotifications}
              className="inline-flex w-fit items-center justify-center rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
            >
              Retry
            </button>
          </div>
        </section>
      )}

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={Bell}
          label="Total notifications"
          value={loading ? "—" : notifications.length}
          description="Account notifications"
        />

        <SummaryCard
          icon={Info}
          label="Unread"
          value={loading ? "—" : unreadCount}
          description="Notifications to review"
        />

        <SummaryCard
          icon={CalendarDays}
          label="Healthcare updates"
          value={
            loading ? "—" : healthcareUpdateCount
          }
          description="Appointment and care updates"
        />
      </section>

      {/* Privacy notice */}
      <section className="overflow-hidden rounded-2xl border border-teal-100 bg-teal-50">
        <div className="flex gap-4 p-5 sm:p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-teal-600 shadow-sm">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-950">
              Notifications may contain sensitive information
            </h2>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
              Review notifications privately and avoid sharing
              notification details or healthcare information through
              unsecured channels.
            </p>
          </div>
        </div>
      </section>

      {/* Notification list */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-6 py-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="font-semibold text-slate-950">
                All notifications
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Review updates related to your ArovaCare account.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">
              <div className="relative sm:min-w-72">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) =>
                    setSearchTerm(event.target.value)
                  }
                  placeholder="Search notifications"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
                />
              </div>

              <div className="relative">
                <select
                  value={notificationFilter}
                  onChange={(event) =>
                    setNotificationFilter(
                      event.target.value,
                    )
                  }
                  className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 pr-10 text-sm font-medium text-slate-600 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10 sm:w-52"
                >
                  <option value="All notifications">
                    All notifications
                  </option>
                  <option value="Appointment">
                    Appointment
                  </option>
                  <option value="Consultation">
                    Consultation
                  </option>
                  <option value="Prescription">
                    Prescription
                  </option>
                  <option value="Message">
                    Message
                  </option>
                  <option value="System">
                    System
                  </option>
                </select>

                <ChevronRight
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-slate-400"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <FilterChip
              icon={Filter}
              label="All notifications"
              active={
                notificationFilter ===
                "All notifications"
              }
              onClick={() =>
                setNotificationFilter(
                  "All notifications",
                )
              }
            />

            <FilterChip
              icon={CalendarDays}
              label="Appointments"
              active={
                notificationFilter === "Appointment"
              }
              onClick={() =>
                setNotificationFilter("Appointment")
              }
            />

            <FilterChip
              icon={HeartPulse}
              label="Consultations"
              active={
                notificationFilter === "Consultation"
              }
              onClick={() =>
                setNotificationFilter("Consultation")
              }
            />

            <FilterChip
              icon={MessageCircle}
              label="Messages"
              active={
                notificationFilter === "Message"
              }
              onClick={() =>
                setNotificationFilter("Message")
              }
            />
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <NotificationSkeleton />
          ) : filteredNotifications.length === 0 ? (
            <EmptyNotifications
              searchTerm={searchTerm}
              notificationFilter={
                notificationFilter
              }
              onClearFilters={() => {
                setSearchTerm("");
                setNotificationFilter(
                  "All notifications",
                );
              }}
            />
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map(
                (notification) => (
                  <NotificationRow
                    key={notification.id}
                    notification={notification}
                    processing={processingIds.includes(
                      notification.id,
                    )}
                    onMarkAsRead={
                      handleMarkAsRead
                    }
                    onDelete={handleDelete}
                  />
                ),
              )}
            </div>
          )}
        </div>
      </section>

      {/* Related pages */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="divide-y divide-slate-100">
          <NavigationRow
            icon={CalendarDays}
            title="Appointments"
            description="Review scheduled and previous appointments"
            href="/patient/appointments"
          />

          <NavigationRow
            icon={MessageCircle}
            title="Messages"
            description="View conversations with your healthcare team"
            href="/patient/chat"
          />

          <NavigationRow
            icon={ShieldCheck}
            title="Security settings"
            description="Manage account security and access settings"
            href="/patient/settings"
          />
        </div>
      </section>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  description,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
          {createElement(icon, {
            size: 19,
            strokeWidth: 1.9,
          })}
        </div>

        <span className="text-2xl font-bold tracking-tight text-slate-950">
          {value}
        </span>
      </div>

      <div className="mt-5">
        <p className="text-sm font-semibold text-slate-800">
          {label}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function FilterChip({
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
        "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition",
        active
          ? "border-teal-200 bg-teal-50 text-teal-700"
          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900",
      ].join(" ")}
    >
      {icon &&
        createElement(icon, {
          size: 14,
          strokeWidth: 1.9,
        })}

      {label}
    </button>
  );
}

function EmptyNotifications({
  searchTerm,
  notificationFilter,
  onClearFilters,
}) {
  const hasFilters =
    searchTerm.trim().length > 0 ||
    notificationFilter !== "All notifications";

  return (
    <div className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
        {hasFilters ? (
          <Search size={25} strokeWidth={1.8} />
        ) : (
          <Bell size={25} strokeWidth={1.8} />
        )}
      </div>

      <h3 className="mt-5 text-base font-semibold text-slate-900">
        {hasFilters
          ? "No matching notifications"
          : "You're all caught up"}
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        {hasFilters
          ? "No notifications match your current search or filter. Try changing your filters."
          : "New appointment, consultation, prescription, message, and account updates will appear here."}
      </p>

      {hasFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-6 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

function NotificationRow({
  notification,
  processing,
  onMarkAsRead,
  onDelete,
}) {
  const icon = getNotificationIcon(
    notification.notification_type,
  );

  return (
    <div
      className={[
        "group flex flex-col gap-4 rounded-xl border p-4 transition sm:flex-row sm:items-start",
        notification.is_read
          ? "border-slate-200 hover:border-slate-300 hover:shadow-sm"
          : "border-teal-200 bg-teal-50/40 shadow-sm",
      ].join(" ")}
    >
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
        {createElement(icon, {
          size: 20,
        })}

        {!notification.is_read && (
          <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-teal-600" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3
            className={[
              "text-sm",
              notification.is_read
                ? "font-semibold text-slate-900"
                : "font-bold text-slate-950",
            ].join(" ")}
          >
            {notification.title}
          </h3>

          <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
            {notification.notification_type_display ||
              notification.notification_type}
          </span>

          {!notification.is_read && (
            <span className="rounded-full bg-teal-100 px-2 py-1 text-[11px] font-semibold text-teal-700">
              Unread
            </span>
          )}
        </div>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          {notification.message}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Clock3 size={13} />
            {formatNotificationDate(
              notification.created_at,
            )}
          </span>

          {notification.read_at && (
            <span>
              Read{" "}
              {formatNotificationDate(
                notification.read_at,
              )}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {!notification.is_read && (
          <button
            type="button"
            onClick={() =>
              onMarkAsRead(notification.id)
            }
            disabled={processing}
            className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-xs font-semibold text-teal-700 transition hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Mark read
          </button>
        )}

        <button
          type="button"
          onClick={() =>
            onDelete(notification.id)
          }
          disabled={processing}
          className="rounded-lg border border-slate-200 p-2 text-slate-400 transition hover:bg-slate-50 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Delete notification"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}

function NotificationSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-xl border border-slate-200 p-4"
        >
          <div className="flex gap-4">
            <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-100" />

            <div className="flex-1 space-y-3">
              <div className="h-4 w-48 rounded bg-slate-100" />
              <div className="h-3 w-full max-w-2xl rounded bg-slate-100" />
              <div className="h-3 w-28 rounded bg-slate-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function getNotificationIcon(type) {
  switch (type) {
    case "Appointment":
      return CalendarDays;

    case "Consultation":
      return HeartPulse;

    case "Prescription":
      return Pill;

    case "Message":
      return MessageCircle;

    case "System":
      return ShieldCheck;

    default:
      return Bell;
  }
}

function formatNotificationDate(value) {
  if (!value) {
    return "Unknown time";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function NavigationRow({
  icon,
  title,
  description,
  href,
}) {
  return (
    <Link
      to={href}
      className="group flex items-center gap-4 px-6 py-4 transition hover:bg-slate-50"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500 transition group-hover:bg-teal-50 group-hover:text-teal-600">
        {createElement(icon, {
          size: 18,
        })}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-800">
          {title}
        </p>

        <p className="mt-0.5 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <ChevronRight
        size={17}
        className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"
      />
    </Link>
  );
}

export default PatientNotifications;