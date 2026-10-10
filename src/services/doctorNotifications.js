import api from "../lib/api";

export const getDoctorNotifications = async () => {
  const response = await api.get("/notifications/");
  return response.data;
};

export const getDoctorUnreadNotificationCount = async () => {
  const response = await api.get("/notifications/unread-count/");
  return response.data;
};

export const markDoctorNotificationAsRead = async (
  notificationId,
) => {
  const response = await api.patch(
    `/notifications/${notificationId}/read/`,
  );

  return response.data;
};

export const markAllDoctorNotificationsAsRead = async () => {
  const response = await api.patch(
    "/notifications/mark-all-read/",
  );

  return response.data;
};

export const deleteDoctorNotification = async (
  notificationId,
) => {
  const response = await api.delete(
    `/notifications/${notificationId}/delete/`,
  );

  return response.data;
};