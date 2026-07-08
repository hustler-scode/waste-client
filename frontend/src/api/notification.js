// src/api/notification.js
import axios from "axios";

const API_BASE = "https://localhost:7029/api/notification";

const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

/** GET /api/notification?Type=...&IsRead=...&DateFrom=...&DateTo=...&Page=...&PageSize=... */
export const getMyNotifications = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.type)      params.append("Type", filters.type);
  if (filters.isRead !== undefined && filters.isRead !== null)
                         params.append("IsRead", filters.isRead);
  if (filters.dateFrom)  params.append("DateFrom", filters.dateFrom);
  if (filters.dateTo)    params.append("DateTo", filters.dateTo);
  if (filters.page)      params.append("Page", filters.page);
  if (filters.pageSize)  params.append("PageSize", filters.pageSize);

  const res = await axios.get(`${API_BASE}?${params}`, { headers: authHeaders() });
  return res.data;
};

/** GET /api/notification/unread-count */
export const getUnreadCount = async () => {
  const res = await axios.get(`${API_BASE}/unread-count`, { headers: authHeaders() });
  return res.data; // { unreadCount: number }
};

/** GET /api/notification/:id */
export const getNotificationById = async (id) => {
  const res = await axios.get(`${API_BASE}/${id}`, { headers: authHeaders() });
  return res.data;
};

/** PUT /api/notification/:id/read */
export const markAsRead = async (id) => {
  const res = await axios.put(`${API_BASE}/${id}/read`, {}, { headers: authHeaders() });
  return res.data;
};

/** PUT /api/notification/mark-multiple-read */
export const markMultipleRead = async (ids) => {
  const res = await axios.put(
    `${API_BASE}/mark-multiple-read`,
    { notificationIds: ids },
    { headers: authHeaders() }
  );
  return res.data;
};

/** PUT /api/notification/mark-all-read */
export const markAllRead = async () => {
  const res = await axios.put(`${API_BASE}/mark-all-read`, {}, { headers: authHeaders() });
  return res.data;
};

/** DELETE /api/notification/:id */
export const deleteNotification = async (id) => {
  const res = await axios.delete(`${API_BASE}/${id}`, { headers: authHeaders() });
  return res.data;
};
