import axios from "axios";

const API_BASE = "https://localhost:7029/api/report";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

// ==================== REPORT GENERATION ====================

export const generateReport = async (request) => {
  const res = await axios.post(`${API_BASE}/generate`, request, {
    headers: getHeaders(),
    responseType: "blob",
  });
  return res;
};

// ==================== REPORT DATA (JSON previews) ====================

export const getDailyReport = async (date) => {
  const params = date ? `?date=${date}` : "";
  const res = await axios.get(`${API_BASE}/daily${params}`, { headers: getHeaders() });
  return res.data;
};

export const getWeeklyReport = async (weekStart) => {
  const params = weekStart ? `?weekStart=${weekStart}` : "";
  const res = await axios.get(`${API_BASE}/weekly${params}`, { headers: getHeaders() });
  return res.data;
};

export const getMonthlyReport = async (year, month) => {
  const params = new URLSearchParams();
  if (year) params.append("year", year);
  if (month) params.append("month", month);
  const res = await axios.get(`${API_BASE}/monthly?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

export const getDriverReport = async (driverId, from, to) => {
  const params = new URLSearchParams();
  if (from) params.append("from", from);
  if (to) params.append("to", to);
  const res = await axios.get(`${API_BASE}/driver/${driverId}?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

export const getWasteAnalysisReport = async (from, to) => {
  const params = new URLSearchParams();
  if (from) params.append("from", from);
  if (to) params.append("to", to);
  const res = await axios.get(`${API_BASE}/waste-analysis?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

export const getSatisfactionReport = async (from, to) => {
  const params = new URLSearchParams();
  if (from) params.append("from", from);
  if (to) params.append("to", to);
  const res = await axios.get(`${API_BASE}/satisfaction?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

// ==================== SCHEDULED REPORTS ====================

export const scheduleReport = async (dto) => {
  const res = await axios.post(`${API_BASE}/schedule`, dto, { headers: getHeaders() });
  return res.data;
};

export const getScheduledReports = async () => {
  const res = await axios.get(`${API_BASE}/schedule`, { headers: getHeaders() });
  return res.data;
};

export const deleteScheduledReport = async (id) => {
  const res = await axios.delete(`${API_BASE}/schedule/${id}`, { headers: getHeaders() });
  return res.data;
};
