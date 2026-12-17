import api from "./axiosInstance";

// GET - the latest notifications and how many are unread
export const getNotifications = () => api.get("/notifications").then((res) => res.data.data);

// PATCH - mark one, or all, as read
export const markNotificationRead = (id) => api.patch(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => api.patch("/notifications/read");
