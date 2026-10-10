import { useMemo, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Bell,
  BellRing,
  CalendarDays,
  CheckCheck,
  Clock3,
  FileText,
  Loader2,
  Mail,
  MessageSquareText,
  RefreshCw,
  Search,
  Trash2,
  WalletCards,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  deleteDoctorNotification,
  getDoctorNotifications,
  markAllDoctorNotificationsAsRead,
  markDoctorNotificationAsRead,
} from "../../services/doctorNotifications";

const TYPE_CONFIG = {
  APPOINTMENT: {
    label: "Appointment",
    icon: CalendarDays,
    className:
      "bg-blue-50 text-blue-700 border-blue-200",
  },

  CONSULTATION: {
    label: "Consultation",
    icon: MessageSquareText,
    className:
      "bg-violet-50 text-violet-700 border-violet-200",
  },

  PRESCRIPTION: {
    label: "Prescription",
    icon: FileText,
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-200",
  },

  PAYMENT: {
    label: "Payment",
    icon: WalletCards,
    className:
      "bg-amber-50 text-amber-700 border-amber-200",
  },

  SYSTEM: {
    label: "System",
    icon: Bell,
    className:
      "bg-slate-100 text-slate-600 border-slate-200",
  },
};

const FILTERS = [
  { value: "ALL", label: "All" },
  { value: "UNREAD", label: "Unread" },
  { value: "READ", label: "Read" },
];

function extractApiError(error) {
  const data = error?.response?.data;

  if (!data) {
    return error?.message || "Something went wrong.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (typeof data.error === "string") {
    return data.error;
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  const firstValue = Object.values(data).find((value) => {
    if (Array.isArray(value)) {
      return value.length > 0;
    }

    return typeof value === "string" && value.trim();
  });

  if (Array.isArray(firstValue)) {
    return String(firstValue[0]);
  }

  if (typeof firstValue === "string") {
    return firstValue;
  }

  return "Unable to complete the request.";
}

function normalizeNotifications(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.notifications)) {
    return data.notifications;
  }

  return [];
}

function getNotificationType(notification) {
  return String(
    notification?.notification_type ||
      notification?.type ||
      notification?.category ||
      "SYSTEM",
  ).toUpperCase();
}

function getNotificationTitle(notification) {
  return (
    notification?.title ||
    notification?.subject ||
    notification?.event ||
    "Notification"
  );
}

function getNotificationMessage(notification) {
  return (
    notification?.message ||
    notification?.description ||
    notification?.body ||
    "You have a new notification."
  );
}

function isNotificationRead(notification) {
  if (
    typeof notification?.is_read === "boolean"
  ) {
    return notification.is_read;
  }

  if (
    typeof notification?.read === "boolean"
  ) {
    return notification.read;
  }

  return false;
}

function getNotificationDate(notification) {
  return (
    notification?.created_at ||
    notification?.timestamp ||
    notification?.updated_at ||
    null
  );
}

function formatDateTime(value) {
  if (!value) {
    return "Date unavailable";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function NotificationIcon({ type }) {
  const config =
    TYPE_CONFIG[type] || TYPE_CONFIG.SYSTEM;

  const Icon = config.icon;

  return (
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${config.className}`}
    >
      <Icon size={18} />
    </div>
  );
}

function NotificationCard({
  notification,
  onRead,
  onDelete,
  processingId,
}) {
  const type = getNotificationType(notification);
  const isRead = isNotificationRead(notification);
  const isProcessing =
    processingId === notification?.id;

  return (
    <article
      className={`rounded-2xl border p-5 shadow-sm transition ${
        isRead
          ? "border-slate-200 bg-white"
          : "border-blue-200 bg-blue-50/30"
      }`}
    >
      <div className="flex gap-4">
        <NotificationIcon type={type} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900">
                  {getNotificationTitle(notification)}
                </h2>

                {!isRead && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    Unread
                  </span>
                )}
              </div>

              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                {getNotificationMessage(notification)}
              </p>
            </div>

            <span className="shrink-0 text-xs text-slate-400">
              {formatDateTime(
                getNotificationDate(notification),
              )}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600">
              {TYPE_CONFIG[type]?.label || "System"}
            </span>

            {!isRead && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={() =>
                  onRead(notification.id)
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isProcessing ? (
                  <Loader2
                    size={14}
                    className="animate-spin"
                  />
                ) : (
                  <CheckCheck size={14} />
                )}

                Mark as read
              </button>
            )}

            <button
              type="button"
              disabled={isProcessing}
              onClick={() =>
                onDelete(notification.id)
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isProcessing ? (
                <Loader2
                  size={14}
                  className="animate-spin"
                />
              ) : (
                <Trash2 size={14} />
              )}

              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function DoctorNotifications() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [processingId, setProcessingId] =
    useState(null);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["doctor-notifications"],
    queryFn: getDoctorNotifications,
  });

  const notifications = useMemo(
    () => normalizeNotifications(data),
    [data],
  );

  const filteredNotifications = useMemo(() => {
    const term = search.trim().toLowerCase();

    return notifications.filter((notification) => {
      const isRead =
        isNotificationRead(notification);

      if (filter === "UNREAD" && isRead) {
        return false;
      }

      if (filter === "READ" && !isRead) {
        return false;
      }

      if (!term) {
        return true;
      }

      const searchableText = [
        getNotificationTitle(notification),
        getNotificationMessage(notification),
        getNotificationType(notification),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(term);
    });
  }, [notifications, filter, search]);

  const unreadCount = useMemo(
    () =>
      notifications.filter(
        (notification) =>
          !isNotificationRead(notification),
      ).length,
    [notifications],
  );

  const markReadMutation = useMutation({
    mutationFn: markDoctorNotificationAsRead,

    onMutate: (notificationId) => {
      setProcessingId(notificationId);
    },

    onSuccess: () => {
      toast.success("Notification marked as read.");

      queryClient.invalidateQueries({
        queryKey: ["doctor-notifications"],
      });
    },

    onError: (requestError) => {
      toast.error(extractApiError(requestError));
    },

    onSettled: () => {
      setProcessingId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteDoctorNotification,

    onMutate: (notificationId) => {
      setProcessingId(notificationId);
    },

    onSuccess: () => {
      toast.success("Notification deleted.");

      queryClient.invalidateQueries({
        queryKey: ["doctor-notifications"],
      });
    },

    onError: (requestError) => {
      toast.error(extractApiError(requestError));
    },

    onSettled: () => {
      setProcessingId(null);
    },
  });

  const markAllMutation = useMutation({
    mutationFn: markAllDoctorNotificationsAsRead,

    onSuccess: () => {
      toast.success(
        "All notifications marked as read.",
      );

      queryClient.invalidateQueries({
        queryKey: ["doctor-notifications"],
      });
    },

    onError: (requestError) => {
      toast.error(extractApiError(requestError));
    },
  });

  const handleDelete = (notificationId) => {
    deleteMutation.mutate(notificationId);
  };

  const handleMarkRead = (notificationId) => {
    markReadMutation.mutate(notificationId);
  };

  const handleMarkAllRead = () => {
    if (unreadCount === 0) {
      return;
    }

    markAllMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-105 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Loader2
            size={18}
            className="animate-spin"
          />
          Loading notifications...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <div className="flex items-start gap-3">
          <XCircle
            size={20}
            className="mt-0.5 text-rose-600"
          />

          <div>
            <h1 className="text-lg font-semibold text-rose-900">
              Unable to load notifications
            </h1>

            <p className="mt-2 text-sm text-rose-700">
              {extractApiError(error)}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-200 transition hover:bg-rose-100"
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-900">
              Notifications
            </h1>

            {unreadCount > 0 && (
              <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                {unreadCount} unread
              </span>
            )}
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Stay updated with appointments, consultations, payments and system activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={
                isFetching
                  ? "animate-spin"
                  : ""
              }
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={
              unreadCount === 0 ||
              markAllMutation.isPending
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {markAllMutation.isPending ? (
              <Loader2
                size={16}
                className="animate-spin"
              />
            ) : (
              <CheckCheck size={16} />
            )}

            Mark all read
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search notifications..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((option) => {
              const active =
                filter === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    setFilter(option.value)
                  }
                  className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {filteredNotifications.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            {unreadCount > 0 ? (
              <BellRing size={21} />
            ) : (
              <Bell size={21} />
            )}
          </div>

          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No notifications found
          </h2>

          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            {search || filter !== "ALL"
              ? "There are no notifications matching your current search or filter."
              : "New notifications will appear here when activity is generated for your account."}
          </p>
        </section>
      ) : (
        <section className="space-y-4">
          {filteredNotifications.map(
            (notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                onRead={handleMarkRead}
                onDelete={handleDelete}
                processingId={processingId}
              />
            ),
          )}
        </section>
      )}

      <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
        <Clock3 size={14} />
        Notifications are loaded directly from your ArovaCare account.
      </div>
    </div>
  );
}