import React, { useEffect, useRef, useState } from "react";
import { Bell, Check, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";

const notificationConfig = {
  APPOINTMENT: {
    label: "Appointment",
    icon: Clock3,
  },
  CONSULTATION: {
    label: "Consultation",
    icon: Clock3,
  },
  PRESCRIPTION: {
    label: "Prescription",
    icon: Check,
  },
  PAYMENT: {
    label: "Payment",
    icon: Check,
  },
  SYSTEM: {
    label: "System",
    icon: Bell,
  },
};

function NotificationIcon({ type }) {
  const config = notificationConfig[type] || notificationConfig.SYSTEM;
  const Icon = config.icon;

  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-500">
      <Icon size={16} />
    </div>
  );
}

function formatTime(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const containerRef = useRef(null);

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  function markAsRead(id) {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, is_read: true }
          : notification
      )
    );
  }

  function markAllAsRead() {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        is_read: true,
      }))
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label="Open notifications"
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-slate-400 transition hover:border-slate-700 hover:bg-slate-900 hover:text-white"
      >
        <Bell size={18} />

        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-teal-400" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-white">
                Notifications
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600">
                {unreadCount > 0
                  ? `${unreadCount} unread`
                  : "You're all caught up"}
              </p>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-[11px] font-medium text-teal-400 transition hover:text-teal-300"
              >
                Mark all read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-600">
                <Bell size={18} />
              </div>

              <p className="mt-4 text-sm font-medium text-slate-400">
                No notifications
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-600">
                New workspace notifications will appear here.
              </p>
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto">
              {notifications.map((notification) => (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() => markAsRead(notification.id)}
                  className={`flex w-full gap-3 border-b border-slate-900 px-4 py-3 text-left transition hover:bg-slate-900 ${
                    notification.is_read ? "opacity-70" : ""
                  }`}
                >
                  <NotificationIcon type={notification.type} />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs font-medium text-slate-300">
                        {notification.title}
                      </p>

                      {!notification.is_read && (
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
                      )}
                    </div>

                    <p className="mt-1 text-[11px] leading-5 text-slate-600">
                      {notification.message}
                    </p>

                    {notification.created_at && (
                      <p className="mt-1 text-[10px] text-slate-700">
                        {formatTime(notification.created_at)}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="border-t border-slate-800 px-4 py-3">
            <Link
              to="/doctor/notifications"
              onClick={() => setOpen(false)}
              className="block text-center text-xs font-medium text-slate-500 transition hover:text-teal-400"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}