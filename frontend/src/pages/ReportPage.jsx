import { useState, useEffect } from "react";
import {
  getDailyReport,
  getWeeklyReport,
  getMonthlyReport,
  getWasteAnalysisReport,
  getSatisfactionReport,
  generateReport,
  getScheduledReports,
  scheduleReport,
  deleteScheduledReport,
} from "../api/report";

// ─── Helpers ────────────────────────────────────────────────────────────────

const today = () => new Date().toISOString().slice(0, 10);
const thisYear = () => new Date().getFullYear();
const thisMonth = () => new Date().getMonth() + 1;
const weekStart = () => {
  const d = new Date();
  d.setDate(d.getDate() - d.getDay());
  return d.toISOString().slice(0, 10);
};

const FORMAT_OPTS = [
  { value: "pdf", label: "📄 PDF", color: "#ef4444" },
  { value: "excel", label: "📊 Excel", color: "#22c55e" },
  { value: "csv", label: "📋 CSV", color: "#3b82f6" },
];

const REPORT_TYPES = [
  { key: "daily", label: "Daily Collection", icon: "📅", desc: "Hourly breakdown of pickups and waste for a single day" },
  { key: "weekly", label: "Weekly Performance", icon: "📈", desc: "7-day driver & completion trends" },
  { key: "monthly", label: "Monthly Summary", icon: "🗓️", desc: "Month-at-a-glance with key KPIs and top drivers" },
  { key: "waste", label: "Waste Analysis", icon: "♻️", desc: "Waste type distribution and recycling opportunities" },
  { key: "satisfaction", label: "Customer Satisfaction", icon: "⭐", desc: "Rating trends, NPS and improvement suggestions" },
];

// ─── KPI Card ────────────────────────────────────────────────────────────────

function KpiCard({ icon, label, value, sub, color }) {
  return (
    <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 12, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ width: 42, height: 42, borderRadius: 10, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{icon}</div>
      <div>
        <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
        <p style={{ margin: "2px 0 0 0", fontSize: 20, fontWeight: 700, color: "#1e293b" }}>{value ?? "—"}</p>
        {sub && <p style={{ margin: 0, fontSize: 10, color: "#94a3b8" }}>{sub}</p>}
      </div>
    </div>
  );
}

// ─── Preview panels ──────────────────────────────────────────────────────────

function DailyPreview({ data }) {
  if (!data) return null;
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px,1fr))", gap: 10, marginBottom: 18 }}>
        <KpiCard icon="📋" label="Total Requests" value={data.totalRequests} color="#4f46e5" />
        <KpiCard icon="✅" label="Completed" value={data.completedRequests} color="#22c55e" />
        <KpiCard icon="⏳" label="Pending" value={data.pendingRequests} color="#f59e0b" />
        <KpiCard icon="🗑️" label="Waste Collected" value={data.totalWasteCollectedKg != null ? `${Number(data.totalWasteCollectedKg).toFixed(1)} kg` : "—"} color="#06b6d4" />
        <KpiCard icon="⚡" label="Efficiency" value={data.collectionEfficiency != null ? `${Number(data.collectionEfficiency).toFixed(1)}%` : "—"} color="#a855f7" />
      </div>
      {data.hourlyBreakdown?.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 8 }}>⏰ Hourly Breakdown</p>
          <table style={{ width: "100%", fontSize: 11, borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {["Hour", "Requests", "Completed", "Waste (kg)"].map(h => (
                  <th key={h} style={{ padding: "6px 10px", textAlign: "left", color: "#64748b", fontWeight: 600, borderBottom: "1px solid #e2e8f0" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.hourlyBreakdown.filter(r => r.requests > 0).map(r => (
                <tr key={r.hour} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "5px 10px" }}>{String(r.hour).padStart(2, "0")}:00</td>
                  <td style={{ padding: "5px 10px" }}>{r.requests}</td>
                  <td style={{ padding: "5px 10px", color: "#166534" }}>{r.completed}</td>
                  <td style={{ padding: "5px 10px" }}>{Number(r.wasteKg ?? 0).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function WeeklyPreview({ data }) {
  if (!data) return null;
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px,1fr))", gap: 10, marginBottom: 18 }}>
        <KpiCard icon="📋" label="Total Requests" value={data.totalRequests} color="#4f46e5" />
        <KpiCard icon="✅" label="Completed" value={data.completedRequests} color="#22c55e" />
        <KpiCard icon="⚡" label="Completion Rate" value={data.completionRate != null ? `${Number(data.completionRate).toFixed(1)}%` : "—"} color="#f59e0b" />
        <KpiCard icon="🗑️" label="Total Waste" value={data.totalWasteKg != null ? `${Number(data.totalWasteKg).toFixed(1)} kg` : "—"} color="#06b6d4" />
        <KpiCard icon="⏱️" label="Avg Response" value={data.averageResponseTimeHours != null ? `${Number(data.averageResponseTimeHours).toFixed(1)} h` : "—"} color="#a855f7" />
      </div>
      {data.dailyBreakdown?.length > 0 && (
        <div style={{ overflowX: "auto", marginBottom: 16 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 8 }}>📅 Daily Breakdown</p>
          <table style={{ width: "100%", fontSize: 11, borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {["Date", "Requests", "Completed", "Waste (kg)", "Efficiency"].map(h => (
                  <th key={h} style={{ padding: "6px 10px", textAlign: "left", color: "#64748b", fontWeight: 600, borderBottom: "1px solid #e2e8f0" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.dailyBreakdown.map(r => (
                <tr key={r.date} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "5px 10px" }}>{new Date(r.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</td>
                  <td style={{ padding: "5px 10px" }}>{r.requests}</td>
                  <td style={{ padding: "5px 10px", color: "#166534" }}>{r.completed}</td>
                  <td style={{ padding: "5px 10px" }}>{Number(r.wasteKg ?? 0).toFixed(1)}</td>
                  <td style={{ padding: "5px 10px" }}>{Number(r.efficiency ?? 0).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data.driverPerformance?.length > 0 && (
        <div>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 8 }}>🏆 Top Drivers</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {data.driverPerformance.slice(0, 5).map((d, i) => (
              <div key={d.driverId} style={{ background: i === 0 ? "#fef9c3" : "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 12 }}>
                <div style={{ fontWeight: 700, color: "#1e293b" }}>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`} {d.driverName}</div>
                <div style={{ color: "#64748b" }}>{d.tasksCompleted}/{d.tasksAssigned} tasks · {Number(d.completionRate ?? 0).toFixed(1)}%</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MonthlyPreview({ data }) {
  if (!data) return null;
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px,1fr))", gap: 10, marginBottom: 18 }}>
        <KpiCard icon="📋" label="Total Requests" value={data.totalRequests} color="#4f46e5" />
        <KpiCard icon="✅" label="Completed" value={data.totalCompleted} color="#22c55e" />
        <KpiCard icon="🗑️" label="Waste" value={data.totalWasteKg != null ? `${Number(data.totalWasteKg).toFixed(1)} kg` : "—"} color="#06b6d4" />
        <KpiCard icon="📅" label="Peak Day" value={data.peakDayRequests} sub={data.peakDay ? new Date(data.peakDay).toLocaleDateString() : ""} color="#f59e0b" />
        <KpiCard icon="⭐" label="Satisfaction" value={data.customerSatisfactionScore != null ? `${data.customerSatisfactionScore}/5` : "—"} color="#a855f7" />
      </div>
      {data.keyMetrics?.length > 0 && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          {data.keyMetrics.map(m => (
            <div key={m.name} style={{ flex: "1 1 140px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "10px 14px" }}>
              <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>{m.name}</p>
              <p style={{ margin: "4px 0 0 0", fontSize: 16, fontWeight: 700, color: "#1e293b" }}>{m.value}</p>
              <span style={{ fontSize: 10, color: m.trend === "up" ? "#166534" : m.trend === "down" ? "#991b1b" : "#64748b" }}>
                {m.trend === "up" ? "▲" : m.trend === "down" ? "▼" : "–"} {Math.abs(m.changePercentage ?? 0).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      )}
      {data.executiveSummary && (
        <div style={{ background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#0c4a6e" }}>
          <strong>📝 Executive Summary:</strong> {data.executiveSummary}
        </div>
      )}
    </div>
  );
}

function WastePreview({ data }) {
  if (!data) return null;
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px,1fr))", gap: 10, marginBottom: 18 }}>
        <KpiCard icon="🗑️" label="Total Waste" value={data.totalWasteKg != null ? `${Number(data.totalWasteKg).toFixed(1)} kg` : "—"} color="#06b6d4" />
        <KpiCard icon="📦" label="Total Requests" value={data.totalRequests} color="#4f46e5" />
      </div>
      {data.wasteTypes?.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 8 }}>♻️ Waste Type Breakdown</p>
          <table style={{ width: "100%", fontSize: 11, borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {["Waste Type", "Requests", "Total (kg)", "Avg (kg)", "%"].map(h => (
                  <th key={h} style={{ padding: "6px 10px", textAlign: "left", color: "#64748b", fontWeight: 600, borderBottom: "1px solid #e2e8f0" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.wasteTypes.map(w => (
                <tr key={w.wasteType} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "5px 10px", fontWeight: 600 }}>{w.wasteType}</td>
                  <td style={{ padding: "5px 10px" }}>{w.requestCount}</td>
                  <td style={{ padding: "5px 10px" }}>{Number(w.totalKg ?? 0).toFixed(1)}</td>
                  <td style={{ padding: "5px 10px" }}>{Number(w.averageKgPerRequest ?? 0).toFixed(1)}</td>
                  <td style={{ padding: "5px 10px" }}>{Number(w.percentage ?? 0).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data.recyclingOpportunities?.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 8 }}>💡 Recycling Opportunities</p>
          {data.recyclingOpportunities.map(r => (
            <div key={r.wasteType} style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: "10px 14px", marginBottom: 8, fontSize: 12 }}>
              <strong>{r.wasteType}</strong>: {r.recommendation}
              <span style={{ float: "right", color: "#166534", fontWeight: 700 }}>{Number(r.potentialRecyclableKg ?? 0).toFixed(1)} kg recyclable</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SatisfactionPreview({ data }) {
  if (!data) return null;
  const stars = [5, 4, 3, 2, 1];
  const maxCount = Math.max(...Object.values(data.ratingDistribution ?? { 0: 1 })) || 1;
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px,1fr))", gap: 10, marginBottom: 18 }}>
        <KpiCard icon="💬" label="Total Feedback" value={data.totalFeedbacks} color="#4f46e5" />
        <KpiCard icon="⭐" label="Avg Rating" value={data.averageRating != null ? `${Number(data.averageRating).toFixed(1)}/5` : "—"} color="#f59e0b" />
        <KpiCard icon="😊" label="Satisfaction" value={data.overallSatisfactionScore != null ? `${Number(data.overallSatisfactionScore).toFixed(1)}%` : "—"} color="#22c55e" />
        <KpiCard icon="📣" label="NPS Score" value={data.netPromoterScore != null ? Number(data.netPromoterScore).toFixed(0) : "—"} color="#a855f7" />
      </div>
      {data.ratingDistribution && (
        <div style={{ marginBottom: 18 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 8 }}>⭐ Rating Distribution</p>
          {stars.map(s => {
            const count = data.ratingDistribution[s] ?? 0;
            return (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                <span style={{ fontSize: 12, width: 50, color: "#374151" }}>{"⭐".repeat(s)}</span>
                <div style={{ flex: 1, height: 10, background: "#f1f5f9", borderRadius: 5, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(count / maxCount) * 100}%`, background: s >= 4 ? "#22c55e" : s === 3 ? "#f59e0b" : "#ef4444", borderRadius: 5, transition: "width 0.5s" }} />
                </div>
                <span style={{ fontSize: 11, width: 24, textAlign: "right", color: "#64748b" }}>{count}</span>
              </div>
            );
          })}
        </div>
      )}
      {data.recentFeedback?.length > 0 && (
        <div>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 8 }}>💬 Recent Feedback</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {data.recentFeedback.slice(0, 5).map(f => (
              <div key={f.feedbackId} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <strong>{f.userName}</strong>
                  <span style={{ color: "#f59e0b" }}>{"⭐".repeat(f.rating)}</span>
                </div>
                {f.comment && <p style={{ margin: "4px 0 0", color: "#64748b" }}>{f.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Scheduled Reports Panel ─────────────────────────────────────────────────

function ScheduledPanel() {
  const [schedules, setSchedules] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ reportType: "daily", schedule: "daily", time: "08:00", format: "pdf", emailRecipients: "" });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };
  const load = async () => { try { setSchedules(await getScheduledReports()); } catch { setSchedules([]); } };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await scheduleReport({
        reportType: form.reportType,
        schedule: form.schedule,
        time: form.time,
        format: form.format,
        emailRecipients: form.emailRecipients.split(",").map(s => s.trim()).filter(Boolean),
      });
      notify("Report scheduled!");
      setShowForm(false);
      load();
    } catch { notify("Failed to schedule report.", "error"); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this schedule?")) return;
    try { await deleteScheduledReport(id); notify("Deleted."); load(); }
    catch { notify("Failed to delete.", "error"); }
  };

  return (
    <div>
      {toast && (
        <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, background: toast.type === "error" ? "#fef2f2" : "#f0fdf4", border: `1px solid ${toast.type === "error" ? "#fecaca" : "#bbf7d0"}`, color: toast.type === "error" ? "#b91c1c" : "#166534", padding: "12px 20px", borderRadius: 10, fontWeight: 600, boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}>
          {toast.type === "error" ? "❌" : "✅"} {toast.msg}
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#1e293b" }}>⏰ Scheduled Reports</h3>
        <button onClick={() => setShowForm(!showForm)} style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)", color: "white", border: "none", padding: "8px 16px", borderRadius: 8, fontWeight: 600, cursor: "pointer", fontSize: 13 }}>
          {showForm ? "✕ Cancel" : "+ Add Schedule"}
        </button>
      </div>
      {showForm && (
        <form onSubmit={handleSubmit} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20, marginBottom: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>Report Type</label>
              <select value={form.reportType} onChange={e => setForm({ ...form, reportType: e.target.value })}
                style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}>
                {REPORT_TYPES.map(r => <option key={r.key} value={r.key}>{r.icon} {r.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>Frequency</label>
              <select value={form.schedule} onChange={e => setForm({ ...form, schedule: e.target.value })}
                style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>Time</label>
              <input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })}
                style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>Format</label>
              <select value={form.format} onChange={e => setForm({ ...form, format: e.target.value })}
                style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}>
                {FORMAT_OPTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: "span 2" }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>Email Recipients (comma-separated)</label>
              <input type="text" value={form.emailRecipients} onChange={e => setForm({ ...form, emailRecipients: e.target.value })}
                placeholder="admin@wcms.com, manager@wcms.com"
                style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13, boxSizing: "border-box" }} />
            </div>
          </div>
          <button type="submit" disabled={loading} style={{ marginTop: 14, background: "linear-gradient(135deg, #4f46e5, #7c3aed)", color: "white", border: "none", padding: "10px 24px", borderRadius: 8, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", fontSize: 14 }}>
            {loading ? "Saving..." : "⏰ Save Schedule"}
          </button>
        </form>
      )}
      {schedules.length === 0 ? (
        <div style={{ textAlign: "center", padding: 40, color: "#94a3b8" }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>⏰</div>
          <p>No scheduled reports yet. Click <strong>Add Schedule</strong> to set one up.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {schedules.map(s => (
            <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "12px 16px" }}>
              <div style={{ flex: 1 }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: "#1e293b" }}>{s.reportType} — {s.schedule} at {s.time}</span>
                <div style={{ fontSize: 11, color: "#64748b" }}>{s.format?.toUpperCase()} · {s.emailRecipients?.join(", ") || "No email"}</div>
              </div>
              <button onClick={() => handleDelete(s.id)} style={{ padding: "4px 10px", fontSize: 11, background: "#ef4444", color: "white", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
                🗑 Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function ReportPage() {
  const [activeTab, setActiveTab] = useState("daily");
  const [preview, setPreview] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [format, setFormat] = useState("pdf");
  const [toast, setToast] = useState(null);

  const [dailyDate, setDailyDate] = useState(today());
  const [weeklyStartDate, setWeeklyStartDate] = useState(weekStart());
  const [monthYear, setMonthYear] = useState(thisYear());
  const [monthNum, setMonthNum] = useState(thisMonth());
  const [rangFrom, setRangFrom] = useState(
    new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 10)
  );
  const [rangTo, setRangTo] = useState(today());

  const notify = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500); };

  const loadPreview = async () => {
    setLoadingPreview(true);
    setPreview(null);
    try {
      let data;
      if (activeTab === "daily") data = await getDailyReport(dailyDate);
      else if (activeTab === "weekly") data = await getWeeklyReport(weeklyStartDate);
      else if (activeTab === "monthly") data = await getMonthlyReport(monthYear, monthNum);
      else if (activeTab === "waste") data = await getWasteAnalysisReport(rangFrom, rangTo);
      else if (activeTab === "satisfaction") data = await getSatisfactionReport(rangFrom, rangTo);
      setPreview(data);
    } catch (err) {
      notify(err.response?.data?.message || "Failed to load preview.", "error");
    } finally {
      setLoadingPreview(false);
    }
  };

  const buildRequest = () => {
    const base = { reportType: activeTab, format };
    if (activeTab === "daily") return { ...base, dateFrom: dailyDate, dateTo: dailyDate };
    if (activeTab === "weekly") return { ...base, dateFrom: weeklyStartDate, dateTo: weeklyStartDate };
    if (activeTab === "monthly") {
      const m = String(monthNum).padStart(2, "0");
      return { ...base, dateFrom: `${monthYear}-${m}-01`, dateTo: `${monthYear}-${m}-28` };
    }
    return { ...base, dateFrom: rangFrom, dateTo: rangTo };
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await generateReport(buildRequest());
      const url = window.URL.createObjectURL(new Blob([res.data], { type: res.headers["content-type"] }));
      const a = document.createElement("a");
      a.href = url;
      const cd = res.headers["content-disposition"] || "";
      const match = cd.match(/filename="?([^"]+)"?/);
      a.download = match ? match[1] : `${activeTab}_report.${format}`;
      a.click();
      window.URL.revokeObjectURL(url);
      notify(`Report downloaded as ${format.toUpperCase()}!`);
    } catch (err) {
      notify(err.response?.data?.message || "Failed to generate report.", "error");
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => { setPreview(null); }, [activeTab]);

  const activeType = REPORT_TYPES.find(r => r.key === activeTab);

  const TABS = [
    ...REPORT_TYPES,
    { key: "scheduled", label: "Scheduled", icon: "⏰", desc: "Manage automated report delivery" },
  ];

  return (
    <div style={{ padding: "0 4px" }}>
      {toast && (
        <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, background: toast.type === "error" ? "#fef2f2" : "#f0fdf4", border: `1px solid ${toast.type === "error" ? "#fecaca" : "#bbf7d0"}`, color: toast.type === "error" ? "#b91c1c" : "#166534", padding: "12px 20px", borderRadius: 10, fontWeight: 600, boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}>
          {toast.type === "error" ? "❌" : "✅"} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#1e293b" }}>📊 Reports & Analytics</h2>
        <p style={{ margin: "4px 0 0 0", color: "#64748b", fontSize: 13 }}>Generate, preview, and export operational reports</p>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: "flex", gap: 2, marginBottom: 20, flexWrap: "wrap", borderBottom: "2px solid #f1f5f9" }}>
        {TABS.map(r => (
          <button
            key={r.key}
            onClick={() => setActiveTab(r.key)}
            style={{
              padding: "10px 14px", fontSize: 13, fontWeight: 600, border: "none",
              borderBottom: activeTab === r.key ? "2px solid #4f46e5" : "2px solid transparent",
              background: "none", color: activeTab === r.key ? "#4f46e5" : "#64748b",
              cursor: "pointer", transition: "all 0.15s", marginBottom: -2,
            }}
          >
            {r.icon} {r.label}
          </button>
        ))}
      </div>

      {activeTab === "scheduled" ? (
        <div className="glass-card" style={{ padding: 24 }}>
          <ScheduledPanel />
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 18, alignItems: "start" }}>

          {/* Left: Controls */}
          <div className="glass-card" style={{ padding: 20 }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 4 }}>
                {activeType?.icon} {activeType?.label}
              </div>
              <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>{activeType?.desc}</p>
            </div>

            <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 16, marginBottom: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>📅 Date Parameters</label>

              {activeTab === "daily" && (
                <div>
                  <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Select Date</label>
                  <input type="date" value={dailyDate} onChange={e => setDailyDate(e.target.value)}
                    style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13, boxSizing: "border-box" }} />
                </div>
              )}

              {activeTab === "weekly" && (
                <div>
                  <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Week Starting</label>
                  <input type="date" value={weeklyStartDate} onChange={e => setWeeklyStartDate(e.target.value)}
                    style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13, boxSizing: "border-box" }} />
                </div>
              )}

              {activeTab === "monthly" && (
                <div style={{ display: "flex", gap: 8 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Year</label>
                    <input type="number" value={monthYear} onChange={e => setMonthYear(Number(e.target.value))} min={2020} max={2100}
                      style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13, boxSizing: "border-box" }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Month</label>
                    <select value={monthNum} onChange={e => setMonthNum(Number(e.target.value))}
                      style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                        <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString("default", { month: "long" })}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {(activeTab === "waste" || activeTab === "satisfaction") && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div>
                    <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>From</label>
                    <input type="date" value={rangFrom} onChange={e => setRangFrom(e.target.value)}
                      style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13, boxSizing: "border-box" }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>To</label>
                    <input type="date" value={rangTo} onChange={e => setRangTo(e.target.value)}
                      style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13, boxSizing: "border-box" }} />
                  </div>
                </div>
              )}
            </div>

            {/* Format selection */}
            <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 16, marginBottom: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>📁 Export Format</label>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {FORMAT_OPTS.map(f => (
                  <button key={f.value} type="button" onClick={() => setFormat(f.value)}
                    style={{ padding: "8px 12px", borderRadius: 8, border: `2px solid ${format === f.value ? f.color : "#e5e7eb"}`, background: format === f.value ? `${f.color}12` : "white", color: format === f.value ? f.color : "#64748b", fontWeight: 600, fontSize: 13, cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button onClick={loadPreview} disabled={loadingPreview}
                style={{ padding: "10px 0", borderRadius: 8, border: "none", background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", color: "white", fontWeight: 600, cursor: loadingPreview ? "not-allowed" : "pointer", fontSize: 14, opacity: loadingPreview ? 0.7 : 1 }}>
                {loadingPreview ? "⏳ Loading..." : "👁 Preview Data"}
              </button>
              <button onClick={handleDownload} disabled={downloading}
                style={{ padding: "10px 0", borderRadius: 8, border: "none", background: "linear-gradient(135deg, #22c55e, #15803d)", color: "white", fontWeight: 600, cursor: downloading ? "not-allowed" : "pointer", fontSize: 14, opacity: downloading ? 0.7 : 1 }}>
                {downloading ? "⏳ Generating..." : `⬇ Download ${format.toUpperCase()}`}
              </button>
            </div>
          </div>

          {/* Right: Preview */}
          <div className="glass-card" style={{ padding: 24, minHeight: 300 }}>
            {loadingPreview ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 260, color: "#94a3b8" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
                <p>Loading report data…</p>
              </div>
            ) : preview == null ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 260, color: "#94a3b8" }}>
                <div style={{ fontSize: 50, marginBottom: 12 }}>📊</div>
                <p style={{ fontSize: 14, fontWeight: 600 }}>Select parameters and click <strong>Preview Data</strong></p>
                <p style={{ fontSize: 12, marginTop: 4 }}>{activeType?.desc}</p>
              </div>
            ) : (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#1e293b" }}>
                    {activeType?.icon} {activeType?.label} Preview
                  </h3>
                  <span style={{ fontSize: 11, color: "#94a3b8" }}>Refreshed at {new Date().toLocaleTimeString()}</span>
                </div>
                {activeTab === "daily" && <DailyPreview data={preview} />}
                {activeTab === "weekly" && <WeeklyPreview data={preview} />}
                {activeTab === "monthly" && <MonthlyPreview data={preview} />}
                {activeTab === "waste" && <WastePreview data={preview} />}
                {activeTab === "satisfaction" && <SatisfactionPreview data={preview} />}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
