import axios from "axios";

const API_BASE = "https://localhost:7029/api/incident";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

export const reportIncident = async (data) => {
  const res = await axios.post(API_BASE, data, { headers: getHeaders() });
  return res.data;
};

export const getAllIncidents = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.keys(filters).forEach((key) => {
    if (filters[key] !== undefined && filters[key] !== null && filters[key] !== "") {
      params.append(key, filters[key]);
    }
  });
  const res = await axios.get(`${API_BASE}?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

export const getMyIncidents = async () => {
  const res = await axios.get(`${API_BASE}/my`, { headers: getHeaders() });
  return res.data;
};

export const getIncidentsByTask = async (taskId) => {
  const res = await axios.get(`${API_BASE}/task/${taskId}`, { headers: getHeaders() });
  return res.data;
};

export const getIncidentById = async (id) => {
  const res = await axios.get(`${API_BASE}/${id}`, { headers: getHeaders() });
  return res.data;
};

export const updateIncident = async (id, data) => {
  const res = await axios.put(`${API_BASE}/${id}`, data, { headers: getHeaders() });
  return res.data;
};

export const resolveIncident = async (id, resolutionNotes) => {
  const res = await axios.put(`${API_BASE}/${id}/resolve`, JSON.stringify(resolutionNotes), {
    headers: { ...getHeaders(), "Content-Type": "application/json" },
  });
  return res.data;
};

export const deleteIncident = async (id) => {
  const res = await axios.delete(`${API_BASE}/${id}`, { headers: getHeaders() });
  return res.data;
};

export const getIncidentStats = async (from, to) => {
  const params = new URLSearchParams();
  if (from) params.append("from", from);
  if (to) params.append("to", to);
  const res = await axios.get(`${API_BASE}/stats?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};
