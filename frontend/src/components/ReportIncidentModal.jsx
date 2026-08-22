import { useState } from "react";
import { reportIncident } from "../api/incident";
import toast from "../utils/toast";

const INCIDENT_TYPES = ["breakdown", "inaccessible", "hazardous", "illegal_dump", "other"];
const SEVERITIES = ["low", "medium", "high"];

const SEVERITY_COLORS = { low: "#22c55e", medium: "#f59e0b", high: "#ef4444" };

export default function ReportIncidentModal({ taskId, onClose, onSuccess }) {
  const [form, setForm] = useState({ type: "", severity: "medium", description: "", photoUrl: "", lat: "", lng: "" });
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  const set = (field, val) => setForm((prev) => ({ ...prev, [field]: val }));

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        set("lat", position.coords.latitude.toFixed(6));
        set("lng", position.coords.longitude.toFixed(6));
        setLocating(false);
      },
      (err) => {
        console.error(err);
        toast.error("Unable to retrieve location. Please enter coordinates manually.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.type) { setError("Please select an incident type."); return; }
    if (!form.description.trim()) { setError("Description is required."); return; }
    setError("");
    setLoading(true);
    try {
      await reportIncident({
        taskId: taskId ?? null,
        type: form.type,
        severity: form.severity,
        description: form.description,
        photoUrl: form.photoUrl || null,
        lat: form.lat ? parseFloat(form.lat) : null,
        lng: form.lng ? parseFloat(form.lng) : null,
      });
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to report incident.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000 }}>
      <div style={{ background: "white", borderRadius: 16, width: "100%", maxWidth: 500, boxShadow: "0 25px 60px rgba(0,0,0,0.25)", overflow: "hidden" }}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg, #ef4444, #b91c1c)", padding: "20px 24px", color: "white" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>🚨 Report Incident</h3>
              {taskId && <p style={{ margin: "4px 0 0 0", fontSize: 12, opacity: 0.85 }}>Task #{taskId}</p>}
            </div>
            <button onClick={onClose} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "white", padding: "6px 10px", borderRadius: 8, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: 24 }}>
          {/* Severity */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Severity</label>
            <div style={{ display: "flex", gap: 8 }}>
              {SEVERITIES.map((s) => (
                <button
                  key={s} type="button"
                  onClick={() => set("severity", s)}
                  style={{
                    flex: 1, padding: "10px 0", borderRadius: 8, border: `2px solid ${form.severity === s ? SEVERITY_COLORS[s] : "#e5e7eb"}`,
                    background: form.severity === s ? `${SEVERITY_COLORS[s]}18` : "white",
                    color: form.severity === s ? SEVERITY_COLORS[s] : "#64748b",
                    fontWeight: 700, fontSize: 13, cursor: "pointer", textTransform: "capitalize", transition: "all 0.15s"
                  }}
                >
                  {s === "high" ? "🔴" : s === "medium" ? "🟡" : "🟢"} {s}
                </button>
              ))}
            </div>
          </div>

          {/* Type */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Incident Type</label>
            <select value={form.type} onChange={(e) => set("type", e.target.value)}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14 }}>
              <option value="">Select type...</option>
              {INCIDENT_TYPES.map((t) => (
                <option key={t} value={t}>{t.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Description <span style={{ color: "#ef4444" }}>*</span></label>
            <textarea value={form.description} onChange={(e) => set("description", e.target.value)}
              rows={3} placeholder="Describe what happened..."
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, resize: "vertical", boxSizing: "border-box" }} />
          </div>

          {/* Photo URL */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Photo URL <span style={{ color: "#9ca3af", fontWeight: 400 }}>(optional)</span></label>
            <input type="url" value={form.photoUrl} onChange={(e) => set("photoUrl", e.target.value)}
              placeholder="https://..."
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, boxSizing: "border-box" }} />
          </div>

          {/* Coordinates */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", margin: 0 }}>Location Coordinates <span style={{ color: "#9ca3af", fontWeight: 400 }}>(optional)</span></label>
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={locating}
                style={{
                  background: "#4f46e5",
                  color: "white",
                  border: "none",
                  padding: "4px 10px",
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: locating ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
                }}
              >
                {locating ? "⏳ Locating..." : "📍 Detect GPS"}
              </button>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <input type="number" step="0.000001" value={form.lat} onChange={(e) => set("lat", e.target.value)}
                  placeholder="Latitude"
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, boxSizing: "border-box" }} />
              </div>
              <div style={{ flex: 1 }}>
                <input type="number" step="0.000001" value={form.lng} onChange={(e) => set("lng", e.target.value)}
                  placeholder="Longitude"
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, boxSizing: "border-box" }} />
              </div>
            </div>
          </div>

          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
              {error}
            </div>
          )}

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" disabled={loading}
              style={{ flex: 1, background: "linear-gradient(135deg, #ef4444, #b91c1c)", color: "white", border: "none", padding: "12px 0", borderRadius: 8, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", fontSize: 14 }}>
              {loading ? "Reporting..." : "🚨 Submit Report"}
            </button>
            <button type="button" onClick={onClose}
              style={{ flex: 1, background: "#f1f5f9", color: "#64748b", border: "none", padding: "12px 0", borderRadius: 8, fontWeight: 600, cursor: "pointer", fontSize: 14 }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
