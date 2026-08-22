import { useState, useEffect } from "react";
import { getAllIncidents, getIncidentStats, resolveIncident, deleteIncident, updateIncident } from "../api/incident";
import { getCurrentUser } from "../api/user";
import ReportIncidentModal from "../components/ReportIncidentModal";

const SEVERITY_STYLES = {
  high:   { bg: "#fef2f2", color: "#b91c1c", dot: "#ef4444", label: "🔴 High" },
  medium: { bg: "#fff7ed", color: "#c2410c", dot: "#f97316", label: "🟡 Medium" },
  low:    { bg: "#f0fdf4", color: "#166534", dot: "#22c55e", label: "🟢 Low" },
};

const TYPE_ICON = {
  breakdown: "🔧", inaccessible: "🚧", hazardous: "☢️",
  illegal_dump: "🗑️", other: "⚠️",
};

function StatCard({ icon, label, value, color = "#4f46e5" }) {
  return (
    <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      <div style={{ width: 44, height: 44, borderRadius: 10, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{icon}</div>
      <div>
        <p style={{ margin: 0, fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>{label}</p>
        <p style={{ margin: "2px 0 0 0", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>{value}</p>
      </div>
    </div>
  );
}

function BarChart({ title, data }) {
  const total = Object.values(data).reduce((s, v) => s + v, 0) || 1;
  const PALETTE = ["#4f46e5", "#ef4444", "#f59e0b", "#22c55e", "#06b6d4", "#a855f7", "#64748b"];
  return (
    <div style={{ flex: 1 }}>
      <h4 style={{ margin: "0 0 12px 0", fontSize: 13, color: "#374151" }}>{title}</h4>
      {Object.entries(data).map(([key, count], i) => {
        const pct = (count / total) * 100;
        return (
          <div key={key} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
            <span style={{ width: 110, fontSize: 12, color: "#475569", textTransform: "capitalize" }}>
              {TYPE_ICON[key] ?? ""} {key.replace(/_/g, " ")}
            </span>
            <div style={{ flex: 1, height: 10, background: "#f1f5f9", borderRadius: 5, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${pct}%`, background: PALETTE[i % PALETTE.length], borderRadius: 5, transition: "width 0.5s" }} />
            </div>
            <span style={{ fontSize: 12, color: "#64748b", width: 24, textAlign: "right" }}>{count}</span>
          </div>
        );
      })}
    </div>
  );
}

function EditIncidentModal({ incident, onClose, onSuccess }) {
  const [type, setType] = useState(incident.type);
  const [severity, setSeverity] = useState(incident.severity);
  const [description, setDescription] = useState(incident.description);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      setError("Description is required.");
      return;
    }
    setLoading(true);
    try {
      await updateIncident(incident.id, { type, severity, description });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update incident.");
    } finally {
      setLoading(false);
    }
  };

  const INCIDENT_TYPES = ["breakdown", "inaccessible", "hazardous", "illegal_dump", "other"];
  const SEVERITIES = ["low", "medium", "high"];
  const SEVERITY_COLORS = { low: "#22c55e", medium: "#f59e0b", high: "#ef4444" };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000 }}>
      <div style={{ background: "white", borderRadius: 16, width: "100%", maxWidth: 500, boxShadow: "0 25px 60px rgba(0,0,0,0.25)", overflow: "hidden" }}>
        <div style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)", padding: "20px 24px", color: "white" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>✏️ Edit Incident #{incident.id}</h3>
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
                  onClick={() => setSeverity(s)}
                  style={{
                    flex: 1, padding: "10px 0", borderRadius: 8, border: `2px solid ${severity === s ? SEVERITY_COLORS[s] : "#e5e7eb"}`,
                    background: severity === s ? `${SEVERITY_COLORS[s]}18` : "white",
                    color: severity === s ? SEVERITY_COLORS[s] : "#64748b",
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
            <select value={type} onChange={(e) => setType(e.target.value)}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14 }}>
              {INCIDENT_TYPES.map((t) => (
                <option key={t} value={t}>{t.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Description <span style={{ color: "#ef4444" }}>*</span></label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)}
              rows={4} placeholder="Describe what happened..."
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, resize: "vertical", boxSizing: "border-box" }} />
          </div>

          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
              {error}
            </div>
          )}

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" disabled={loading}
              style={{ flex: 1, background: "linear-gradient(135deg, #f59e0b, #d97706)", color: "white", border: "none", padding: "12px 0", borderRadius: 8, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", fontSize: 14 }}>
              {loading ? "Saving..." : "Save Changes"}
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

export default function IncidentPage() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ page: 1, pageSize: 10, severity: "", type: "", isResolved: "" });
  // Note: isResolved is kept for the resolve/open toggle but not shown as a filter dropdown
  const [totalCount, setTotalCount] = useState(0);
  const [resolveModal, setResolveModal] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [viewIncident, setViewIncident] = useState(null);
  const [editIncident, setEditIncident] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      let user = currentUser;
      if (!user) {
        user = await getCurrentUser();
        setCurrentUser(user);
      }

      const isAdmin = user.roles?.includes("Admin");
      const activeFilters = { ...filters };
      if (!isAdmin) {
        activeFilters.reportedBy = user.id;
      }

      const promises = [getAllIncidents(activeFilters)];
      if (isAdmin) {
        promises.push(getIncidentStats());
      }

      const [incResult, statsResult] = await Promise.all(promises);
      setIncidents(incResult.items ?? []);
      setTotalCount(incResult.totalCount ?? 0);
      if (isAdmin && statsResult) {
        setStats(statsResult);
      } else {
        setStats(null);
      }
    } catch (err) {
      console.error("Failed to load incidents", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [filters]);

  const handleResolve = async () => {
    try {
      await resolveIncident(resolveModal.id, resolveModal.notes || null);
      showToast("Incident resolved!");
      setResolveModal(null);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to resolve.", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this incident permanently?")) return;
    try {
      await deleteIncident(id);
      showToast("Incident deleted.");
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete.", "error");
    }
  };

  const totalPages = Math.ceil(totalCount / filters.pageSize);

  return (
    <div style={{ padding: "0 4px" }}>
      {toast && (
        <div style={{
          position: "fixed", top: 20, right: 20, zIndex: 9999,
          background: toast.type === "error" ? "#fef2f2" : "#f0fdf4",
          border: `1px solid ${toast.type === "error" ? "#fecaca" : "#bbf7d0"}`,
          color: toast.type === "error" ? "#b91c1c" : "#166534",
          padding: "12px 20px", borderRadius: 10, fontWeight: 600, boxShadow: "0 4px 20px rgba(0,0,0,0.1)"
        }}>
          {toast.type === "error" ? "❌" : "✅"} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#1e293b" }}>🚨 Incident Management</h2>
          <p style={{ margin: "4px 0 0 0", color: "#64748b", fontSize: 13 }}>Track, resolve, and analyze field incidents</p>
        </div>
        <button
          onClick={() => setShowReportModal(true)}
          style={{ background: "linear-gradient(135deg, #ef4444, #b91c1c)", color: "white", border: "none", padding: "10px 18px", borderRadius: 10, fontWeight: 600, cursor: "pointer", fontSize: 14 }}>
          + Report Incident
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 24 }}>
          <StatCard icon="📋" label="Total Incidents" value={stats.totalIncidents} color="#4f46e5" />
          <StatCard icon="✅" label="Resolved" value={stats.resolvedIncidents} color="#22c55e" />
          <StatCard icon="🔴" label="Unresolved" value={stats.unresolvedIncidents} color="#ef4444" />
          <StatCard icon="⏱️" label="Avg Resolution" value={stats.averageResolutionTimeHours > 0 ? `${stats.averageResolutionTimeHours.toFixed(1)}h` : "—"} color="#f59e0b" />
        </div>
      )}

      {/* Charts */}
      {stats && (Object.keys(stats.typeDistribution ?? {}).length > 0 || Object.keys(stats.severityDistribution ?? {}).length > 0) && (
        <div className="glass-card" style={{ width: "100%", boxSizing: "border-box", display: "flex", gap: 32, marginBottom: 24, padding: "16px 20px", flexWrap: "wrap" }}>
          {Object.keys(stats.typeDistribution ?? {}).length > 0 && (
            <BarChart title="By Incident Type" data={stats.typeDistribution} />
          )}
          {Object.keys(stats.severityDistribution ?? {}).length > 0 && (
            <BarChart title="By Severity" data={stats.severityDistribution} />
          )}
          {stats.monthlyTrend && stats.monthlyTrend.length > 0 && (
            <div style={{ flex: "1 1 100%", marginTop: 12, borderTop: "1px solid #f1f5f9", paddingTop: 16 }}>
              <h4 style={{ margin: "0 0 12px 0", fontSize: 13, color: "#374151", fontWeight: 600 }}>📈 Monthly Reporting Trend</h4>
              <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 10 }}>
                {stats.monthlyTrend.map((t) => (
                  <div key={t.month} style={{ border: "1px solid #e2e8f0", borderRadius: 8, padding: "10px 14px", minWidth: 110, textAlign: "center", background: "#f8fafc", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
                    <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em" }}>{t.month}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, margin: "4px 0", color: "#4f46e5" }}>{t.count}</div>
                    <div style={{ fontSize: 10, color: "#166534", fontWeight: 600, background: "#d1fae5", padding: "2px 6px", borderRadius: 12, display: "inline-block" }}>
                      Resolved: {t.resolved}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="glass-card" style={{ width: "100%", boxSizing: "border-box", marginBottom: 20, padding: "14px 16px" }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <select value={filters.severity} onChange={(e) => setFilters({ ...filters, severity: e.target.value, page: 1 })}
            style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}>
            <option value="">All Severities</option>
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </select>
          <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}
            style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}>
            <option value="">All Types</option>
            <option value="breakdown">🔧 Breakdown</option>
            <option value="inaccessible">🚧 Inaccessible</option>
            <option value="hazardous">☢️ Hazardous</option>
            <option value="illegal_dump">🗑️ Illegal Dump</option>
            <option value="other">⚠️ Other</option>
          </select>
          <button onClick={() => setFilters({ page: 1, pageSize: 10, severity: "", type: "", isResolved: "" })}
            style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #d1d5db", background: "#f8fafc", cursor: "pointer", fontSize: 13 }}>
            Reset
          </button>
          <span style={{ marginLeft: "auto", fontSize: 13, color: "#64748b" }}>{totalCount} results</span>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ width: "100%", boxSizing: "border-box", overflowX: "auto", padding: 0 }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>🚨</div>
            <p>No incidents found.</p>
          </div>
        ) : (
          <table className="user-table" style={{ margin: 0 }}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Severity</th>
                <th>Reported By</th>
                <th>Task / Address</th>
                <th>Description</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((inc) => {
                const sev = SEVERITY_STYLES[inc.severity?.toLowerCase()] ?? SEVERITY_STYLES.medium;
                return (
                  <tr key={inc.id}>
                    <td>#{inc.id}</td>
                    <td>
                      <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13 }}>
                        {TYPE_ICON[inc.type] ?? "⚠️"} {inc.type?.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td>
                      <span style={{ background: sev.bg, color: sev.color, padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700 }}>
                        {sev.label}
                      </span>
                    </td>
                    <td style={{ fontSize: 13 }}>{inc.reportedByName}</td>
                    <td style={{ fontSize: 12, color: "#475569" }}>
                      {inc.taskId ? <div>Task #{inc.taskId}</div> : null}
                      {inc.pickupAddress && <div style={{ color: "#94a3b8", fontSize: 11 }}>{inc.pickupAddress}</div>}
                    </td>
                    <td style={{ maxWidth: 200, fontSize: 12, color: "#475569" }}>
                      {inc.description.length > 80 ? inc.description.slice(0, 80) + "..." : inc.description}
                    </td>
                    <td>
                      {inc.isResolved ? (
                        <span style={{ background: "#d1fae5", color: "#065f46", padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700 }}>✅ Resolved</span>
                      ) : (
                        <span style={{ background: "#fee2e2", color: "#991b1b", padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700 }}>⏳ Open</span>
                      )}
                    </td>
                    <td style={{ fontSize: 12, color: "#64748b" }}>{new Date(inc.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button onClick={() => setViewIncident(inc)}
                          style={{ padding: "4px 10px", fontSize: 11, background: "#3b82f6", color: "white", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
                          👁 View
                        </button>
                        {!inc.isResolved && currentUser && (currentUser.roles?.includes("Admin") || currentUser.id === inc.reportedBy) && (
                          <button onClick={() => setEditIncident(inc)}
                            style={{ padding: "4px 10px", fontSize: 11, background: "#f59e0b", color: "white", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
                            ✏️ Edit
                          </button>
                        )}
                        {!inc.isResolved && currentUser?.roles?.includes("Admin") && (
                          <button onClick={() => setResolveModal({ id: inc.id, notes: "" })}
                            style={{ padding: "4px 10px", fontSize: 11, background: "#22c55e", color: "white", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
                            ✅ Resolve
                          </button>
                        )}
                        {currentUser && (currentUser.roles?.includes("Admin") || currentUser.id === inc.reportedBy) && (
                          <button onClick={() => handleDelete(inc.id)}
                            style={{ padding: "4px 10px", fontSize: 11, background: "#ef4444", color: "white", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
                            🗑
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
          <button disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
            style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #d1d5db", cursor: "pointer" }}>← Previous</button>
          <span style={{ fontSize: 13, color: "#64748b" }}>Page {filters.page} of {totalPages}</span>
          <button disabled={filters.page >= totalPages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
            style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid #d1d5db", cursor: "pointer" }}>Next →</button>
        </div>
      )}

      {/* View Detail Modal */}
      {viewIncident && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000 }}>
          <div style={{ background: "white", borderRadius: 16, width: "100%", maxWidth: 520, boxShadow: "0 25px 60px rgba(0,0,0,0.25)", overflow: "hidden" }}>
            <div style={{ background: "linear-gradient(135deg, #1e3a5f, #4f46e5)", padding: "18px 22px", color: "white", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>Incident #{viewIncident.id} — {TYPE_ICON[viewIncident.type]} {viewIncident.type?.replace(/_/g, " ")}</strong>
              <button onClick={() => setViewIncident(null)} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "white", padding: "5px 10px", borderRadius: 6, cursor: "pointer" }}>✕</button>
            </div>
            <div style={{ padding: 22 }}>
              {[
                ["Severity", (() => { const s = SEVERITY_STYLES[viewIncident.severity?.toLowerCase()] ?? SEVERITY_STYLES.medium; return <span style={{ background: s.bg, color: s.color, padding: "2px 10px", borderRadius: 12, fontSize: 12, fontWeight: 700 }}>{s.label}</span>; })()],
                ["Reported By", viewIncident.reportedByName],
                ["Task ID", viewIncident.taskId ? `#${viewIncident.taskId}` : "—"],
                ["Pickup Address", viewIncident.pickupAddress ?? "—"],
                ["Status", viewIncident.isResolved ? "✅ Resolved" : "⏳ Open"],
                ["Reported At", new Date(viewIncident.createdAt).toLocaleString()],
                ["Resolved At", viewIncident.resolvedAt ? new Date(viewIncident.resolvedAt).toLocaleString() : "—"],
              ].map(([label, val]) => (
                <div key={label} style={{ display: "flex", gap: 12, marginBottom: 10, borderBottom: "1px solid #f1f5f9", paddingBottom: 10 }}>
                  <span style={{ width: 130, fontSize: 12, fontWeight: 600, color: "#64748b", flexShrink: 0 }}>{label}</span>
                  <span style={{ fontSize: 13, color: "#1e293b" }}>{val}</span>
                </div>
              ))}
              <div style={{ marginTop: 4 }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: "#64748b", marginBottom: 4 }}>Description</p>
                <p style={{ fontSize: 13, color: "#374151", background: "#f8fafc", padding: "10px 14px", borderRadius: 8, margin: 0 }}>{viewIncident.description}</p>
              </div>
              {viewIncident.photoUrl && (
                <div style={{ marginTop: 12 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "#64748b", marginBottom: 6 }}>Photo</p>
                  <img src={viewIncident.photoUrl} alt="Incident" style={{ maxWidth: "100%", borderRadius: 8, border: "1px solid #e2e8f0" }} onError={(e) => { e.target.style.display = "none"; }} />
                </div>
              )}
              {viewIncident.lat && viewIncident.lng && (
                <a href={`https://www.google.com/maps?q=${viewIncident.lat},${viewIncident.lng}`} target="_blank" rel="noreferrer"
                  style={{ display: "block", marginTop: 12, fontSize: 13, color: "#4f46e5", fontWeight: 600 }}>
                  📍 View on Google Maps
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Resolve Modal */}
      {resolveModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3000 }}>
          <div style={{ background: "white", borderRadius: 14, width: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.2)", overflow: "hidden" }}>
            <div style={{ background: "#22c55e", padding: "16px 20px", color: "white" }}>
              <h3 style={{ margin: 0, fontWeight: 700 }}>✅ Resolve Incident #{resolveModal.id}</h3>
            </div>
            <div style={{ padding: 20 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Resolution Notes (optional)</label>
              <textarea rows={3} value={resolveModal.notes}
                onChange={(e) => setResolveModal({ ...resolveModal, notes: e.target.value })}
                placeholder="Describe how this was resolved..."
                style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, boxSizing: "border-box", resize: "vertical" }} />
              <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                <button onClick={handleResolve} style={{ flex: 1, background: "#22c55e", color: "white", border: "none", padding: "11px 0", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>Mark Resolved</button>
                <button onClick={() => setResolveModal(null)} style={{ flex: 1, background: "#f1f5f9", color: "#64748b", border: "none", padding: "11px 0", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editIncident && (
        <EditIncidentModal
          incident={editIncident}
          onClose={() => setEditIncident(null)}
          onSuccess={() => {
            showToast("Incident updated successfully!");
            setEditIncident(null);
            fetchAll();
          }}
        />
      )}

      {/* Report Incident Modal */}
      {showReportModal && (
        <ReportIncidentModal
          onClose={() => setShowReportModal(false)}
          onSuccess={() => { showToast("Incident reported!"); fetchAll(); }}
        />
      )}
    </div>
  );
}
