import axios from "axios";

const API_BASE = "https://localhost:7029/api/truck";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

export const createTruck = async (data) => {
  const res = await axios.post(API_BASE, data, { headers: getHeaders() });
  return res.data;
};

export const getTrucks = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.keys(filters).forEach(key => {
    if (filters[key] !== undefined && filters[key] !== null && filters[key] !== "") {
      params.append(key, filters[key]);
    }
  });
  
  const res = await axios.get(`${API_BASE}?${params.toString()}`, { headers: getHeaders() });
  return res.data;
};

export const getAvailableTrucks = async () => {
  const res = await axios.get(`${API_BASE}/available`, { headers: getHeaders() });
  return res.data;
};

export const deleteTruck = async (id) => {
  const res = await axios.delete(`${API_BASE}/${id}`, { headers: getHeaders() });
  return res.data;
};

export const updateTruckStatus = async (id, status) => {
  const res = await axios.put(`${API_BASE}/${id}/status`, `"${status}"`, {
    headers: { ...getHeaders(), 'Content-Type': 'application/json' }
  });
  return res.data;
};

export const updateTruck = async (id, data) => {
  const res = await axios.put(`${API_BASE}/${id}`, data, { headers: getHeaders() });
  return res.data;
};

export const getTruckById = async (id) => {
  const res = await axios.get(`${API_BASE}/${id}`, { headers: getHeaders() });
  return res.data;
};

export const assignDriver = async (truckId, driverId) => {
  const res = await axios.put(`${API_BASE}/${truckId}/assign-driver/${driverId}`, {}, { headers: getHeaders() });
  return res.data;
};

export const unassignDriver = async (truckId) => {
  const res = await axios.put(`${API_BASE}/${truckId}/unassign-driver`, {}, { headers: getHeaders() });
  return res.data;
};
