import axios from "axios";

const API_BASE = "https://localhost:7029/api/wastetype";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return { Authorization: `Bearer ${token}` };
};

export const getAllWasteTypes = async () => {
  const res = await axios.get(`${API_BASE}/simple`, { headers: getHeaders() });
  return res.data;
};
