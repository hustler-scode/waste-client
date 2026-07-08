import axios from "axios";

const API_BASE = "https://localhost:7029/api/dashboard";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

// ==================== FULL DASHBOARD ====================

export const getDashboardData = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.keys(filters).forEach((key) => {
    if (filters[key] !== undefined && filters[key] !== null && filters[key] !== "") {
      params.append(key, filters[key]);
    }
  });
  const res = await axios.get(`${API_BASE}?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

// ==================== METRICS ====================

export const getMetrics = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.keys(filters).forEach((key) => {
    if (filters[key] !== undefined && filters[key] !== null && filters[key] !== "") {
      params.append(key, filters[key]);
    }
  });
  const res = await axios.get(`${API_BASE}/metrics?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

// ==================== CHARTS ====================

export const getTrends = async (period = "week") => {
  const res = await axios.get(`${API_BASE}/trends?period=${period}`, { headers: getHeaders() });
  return res.data;
};

export const getWasteByType = async (from, to) => {
  const params = new URLSearchParams();
  if (from) params.append("from", from);
  if (to) params.append("to", to);
  const res = await axios.get(`${API_BASE}/waste-by-type?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

export const getStatusDistribution = async () => {
  const res = await axios.get(`${API_BASE}/status-distribution`, { headers: getHeaders() });
  return res.data;
};

export const getFleetUtilization = async () => {
  const res = await axios.get(`${API_BASE}/fleet-utilization`, { headers: getHeaders() });
  return res.data;
};

export const getHotspots = async (from, to) => {
  const params = new URLSearchParams();
  if (from) params.append("from", from);
  if (to) params.append("to", to);
  const res = await axios.get(`${API_BASE}/hotspots?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

export const getRecentActivities = async (count = 10) => {
  const res = await axios.get(`${API_BASE}/recent-activities?count=${count}`, { headers: getHeaders() });
  return res.data;
};

export const getTopPerformers = async (metric = "requests", limit = 5) => {
  const res = await axios.get(`${API_BASE}/top-performers?metric=${metric}&limit=${limit}`, { headers: getHeaders() });
  return res.data;
};
