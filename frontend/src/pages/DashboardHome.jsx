import { useState, useEffect, useRef } from "react";
import "../styles/DashboardHome.css";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  getDashboardData,
  getTopPerformers,
} from "../api/dashboard";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// ─── Helpers ────────────────────────────────────────────────────────────────

const fmt = (ts) => {
  if (!ts) return "—";
  const d = new Date(ts);
  const now = new Date();
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

// ─── Mini Sparkline ──────────────────────────────────────────────────────────

function Sparkline({ color, up }) {
  const points = up
    ? [30, 35, 28, 40, 38, 50, 55]
    : [55, 50, 48, 40, 38, 30, 25];
  const max = Math.max(...points);
  const min = Math.min(...points);
  const h = 32;
  const w = 70;
  const step = w / (points.length - 1);
  const coords = points.map((p, i) => [
    i * step,
    h - ((p - min) / (max - min + 1)) * h,
  ]);
  const d = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c[0]},${c[1]}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Metric Card ────────────────────────────────────────────────────────────

function MetricCard({ metric }) {
  if (!metric) return null;
  const { label, value, subtext, icon, color, changePercentage, trend } = metric;

  const colorMap = {
    blue: { bg: "rgba(59,130,246,0.1)", accent: "#3B82F6" },
    green: { bg: "rgba(16,185,129,0.1)", accent: "#10B981" },
    indigo: { bg: "rgba(99,102,241,0.1)", accent: "#6366F1" },
    purple: { bg: "rgba(139,92,246,0.1)", accent: "#8B5CF6" },
    emerald: { bg: "rgba(52,211,153,0.1)", accent: "#34D399" },
    amber: { bg: "rgba(245,158,11,0.1)", accent: "#F59E0B" },
    yellow: { bg: "rgba(234,179,8,0.1)", accent: "#EAB308" },
    red: { bg: "rgba(239,68,68,0.1)", accent: "#EF4444" },
    teal: { bg: "rgba(20,184,166,0.1)", accent: "#14B8A6" },
    gray: { bg: "rgba(148,163,184,0.1)", accent: "#94A3B8" },
  };

  const { bg, accent } = colorMap[color] || colorMap.blue;
  const isUp = trend === "up";
  const isDown = trend === "down";

  return (
    <div className="db-metric-card">
      <div className="db-metric-icon" style={{ background: bg, color: accent }}>{icon}</div>
      <div className="db-metric-body">
        <p className="db-metric-label">{label}</p>
        <p className="db-metric-value" style={{ color: accent }}>{value}</p>
        {subtext && <p className="db-metric-sub">{subtext}</p>}
      </div>
      {changePercentage !== undefined && changePercentage !== null && (
        <div className="db-metric-trend">
          <Sparkline color={accent} up={isUp} />
          <span className={`db-trend-badge ${isUp ? "up" : isDown ? "down" : "neutral"}`}>
            {isUp ? "▲" : isDown ? "▼" : "→"}
            {" "}{Math.abs(Number(changePercentage)).toFixed(1)}%
          </span>
        </div>
      )}
    </div>
  );
}

// ─── Gauge Chart ────────────────────────────────────────────────────────────

function GaugeChart({ data }) {
  if (!data) return <div className="db-empty">No data</div>;
  const { value = 0, label = "Fleet Utilization", status = "good" } = data;
  const pct = Math.min(100, Math.max(0, Number(value)));
  const radius = 70;
  const circumference = Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const statusColor = { good: "#10B981", warning: "#F59E0B", danger: "#EF4444" }[status] || "#3B82F6";

  return (
    <div className="db-gauge-wrap">
      <svg viewBox="0 0 160 90" width="160" height="90">
        <path
          d="M 10 80 A 70 70 0 0 1 150 80"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M 10 80 A 70 70 0 0 1 150 80"
          fill="none"
          stroke={statusColor}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
        <text x="80" y="74" textAnchor="middle" fontSize="22" fontWeight="700" fill={statusColor}>
          {pct.toFixed(0)}%
        </text>
        <text x="80" y="86" textAnchor="middle" fontSize="9" fill="#94a3b8">
          {label}
        </text>
        <text x="10" y="90" textAnchor="middle" fontSize="9" fill="#94a3b8">0%</text>
        <text x="150" y="90" textAnchor="middle" fontSize="9" fill="#94a3b8">100%</text>
      </svg>
      <div className="db-gauge-status" style={{ color: statusColor }}>
        {status === "good" ? "✅ Optimal" : status === "warning" ? "⚠️ Moderate" : "🚨 Low"}
      </div>
    </div>
  );
}

// ─── Activity Item ───────────────────────────────────────────────────────────

function ActivityItem({ activity }) {
  const { icon, title, description, status, userName, timestamp, color } = activity;
  return (
    <div className="db-activity-item">
      <div className="db-activity-icon" style={{ background: `${color}18`, color }}>
        {icon}
      </div>
      <div className="db-activity-body">
        <p className="db-activity-title">{title}</p>
        <p className="db-activity-desc">{description}</p>
        <div className="db-activity-meta">
          <span className="db-activity-user">👤 {userName}</span>
          <span className="db-activity-time">{fmt(timestamp)}</span>
          <span className="db-activity-status" style={{ background: `${color}18`, color }}>
            {status}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Performer Card ──────────────────────────────────────────────────────────

function PerformerCard({ performer, rank }) {
  const { name, role, metricValue, metric, badge } = performer;
  const medals = ["🥇", "🥈", "🥉"];
  const medal = medals[rank] || `#${rank + 1}`;
  return (
    <div className="db-performer-card" style={{ animationDelay: `${rank * 0.07}s` }}>
      <span className="db-performer-rank">{medal}</span>
      <div className="db-performer-info">
        <p className="db-performer-name">{name}</p>
        <p className="db-performer-role">{role}</p>
      </div>
      <div className="db-performer-score">
        <span className="db-performer-badge">{badge}</span>
        <span className="db-performer-value">{metricValue}</span>
        <span className="db-performer-metric">{metric}</span>
      </div>
    </div>
  );
}

// ─── Period Selector ─────────────────────────────────────────────────────────

function PeriodSelector({ value, onChange }) {
  const opts = [
    { label: "Today", value: "today" },
    { label: "Week", value: "week" },
    { label: "Month", value: "month" },
    { label: "Quarter", value: "quarter" },
    { label: "Year", value: "year" },
  ];
  return (
    <div className="db-period-selector">
      {opts.map((o) => (
        <button
          key={o.value}
          className={`db-period-btn ${value === o.value ? "active" : ""}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ─── Chart Options ───────────────────────────────────────────────────────────

const lineOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: "top", labels: { usePointStyle: true, font: { size: 11 } } },
    tooltip: { mode: "index", intersect: false },
  },
  scales: {
    x: { grid: { color: "rgba(0,0,0,0.04)" }, ticks: { font: { size: 10 } } },
    y: { grid: { color: "rgba(0,0,0,0.04)" }, ticks: { font: { size: 10 } }, beginAtZero: true },
  },
  interaction: { mode: "nearest", axis: "x", intersect: false },
};

const barOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: "top", labels: { usePointStyle: true, font: { size: 11 } } },
  },
  scales: {
    x: { grid: { display: false }, ticks: { font: { size: 10 } } },
    y: { grid: { color: "rgba(0,0,0,0.04)" }, ticks: { font: { size: 10 } }, beginAtZero: true },
  },
};

const doughnutOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "right",
      labels: { usePointStyle: true, font: { size: 11 }, padding: 12 },
    },
    tooltip: {
      callbacks: {
        label: (ctx) => ` ${ctx.label}: ${ctx.formattedValue} requests`,
      },
    },
  },
  cutout: "65%",
};

// ─── Main Component ──────────────────────────────────────────────────────────

export default function DashboardHome() {
  const [period, setPeriod] = useState("week");
  const [performerMetric, setPerformerMetric] = useState("requests");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [metrics, setMetrics] = useState(null);
  const [trends, setTrends] = useState(null);
  const [wasteByType, setWasteByType] = useState(null);
  const [statusDist, setStatusDist] = useState(null);
  const [fleetUtil, setFleetUtil] = useState(null);
  const [driverPerformance, setDriverPerformance] = useState(null);
  const [efficiencyTrend, setEfficiencyTrend] = useState(null);
  const [hotspots, setHotspots] = useState([]);
  const [activities, setActivities] = useState([]);
  const [performers, setPerformers] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const dash = await getDashboardData({ period });

      setMetrics(dash.keyMetrics || null);
      setTrends(dash.charts?.requestTrends || null);
      setWasteByType(dash.charts?.wasteByType || null);
      setStatusDist(dash.charts?.requestStatusDistribution || null);
      setFleetUtil(dash.charts?.fleetUtilization || null);
      setDriverPerformance(dash.charts?.driverPerformance || null);
      setEfficiencyTrend(dash.charts?.collectionEfficiencyTrend || null);
      setHotspots(dash.charts?.collectionHotspots || []);
      setActivities(dash.recentActivities || []);
      setPerformers(dash.topPerformers || []);
      setLastUpdated(new Date());
    } catch (err) {
      console.error(err);
      setError("Failed to load dashboard data. Make sure the API server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [period]);

  const loadPerformers = async () => {
    try {
      const data = await getTopPerformers(performerMetric, 5);
      setPerformers(data || []);
    } catch {
      // silent fail
    }
  };
  useEffect(() => { loadPerformers(); }, [performerMetric]);

  const trendsChartData = trends
    ? {
        labels: trends.labels || [],
        datasets: (trends.datasets || []).map((ds) => ({
          label: ds.label,
          data: ds.data,
          borderColor: ds.borderColor,
          backgroundColor: ds.backgroundColor,
          fill: ds.fill,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 6,
        })),
      }
    : null;

  const wasteChartData = wasteByType
    ? {
        labels: wasteByType.labels || [],
        datasets: (wasteByType.datasets || []).map((ds, i) => ({
          label: ds.label,
          data: ds.data,
          backgroundColor: i === 0
            ? ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6", "#F97316"]
            : "#94A3B880",
          borderColor: i === 0 ? "transparent" : "#94A3B8",
          borderWidth: i === 0 ? 0 : 1,
          borderRadius: 6,
        })),
      }
    : null;

  const statusChartData = statusDist
    ? {
        labels: (statusDist.labels || []).map((l) =>
          l.charAt(0).toUpperCase() + l.slice(1).replace(/_/g, " ")
        ),
        datasets: [
          {
            data: statusDist.data || [],
            backgroundColor: statusDist.colors || [],
            borderWidth: 3,
            borderColor: "#fff",
            hoverBorderWidth: 0,
          },
        ],
      }
    : null;

  const driverPerformanceChartData = driverPerformance
    ? {
        labels: driverPerformance.labels || [],
        datasets: (driverPerformance.datasets || []).map((ds) => ({
          label: ds.label,
          data: ds.data,
          borderColor: ds.borderColor || "#8B5CF6",
          backgroundColor: ds.backgroundColor || "rgba(139, 92, 246, 0.1)",
          fill: ds.fill ?? true,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 6,
        })),
      }
    : null;

  const efficiencyChartData = efficiencyTrend
    ? {
        labels: efficiencyTrend.labels || [],
        datasets: (efficiencyTrend.datasets || []).map((ds) => ({
          label: ds.label,
          data: ds.data,
          backgroundColor: ds.backgroundColor || "#10B981",
          borderColor: ds.borderColor || "#059669",
          borderWidth: 1,
          borderRadius: 6,
        })),
      }
    : null;

  const METRIC_KEYS_ROW1 = ["totalRequests", "todayRequests", "weeklyRequests", "monthlyRequests"];
  const METRIC_KEYS_ROW2 = ["collectionEfficiency", "averageResponseTime", "customerSatisfaction", "pendingApprovals"];
  const METRIC_KEYS_ROW3 = ["activeTrucks", "idleTrucks", "fleetUtilization", "totalWasteCollected"];

  if (loading) {
    return (
      <div className="db-loading">
        <div className="db-loading-spinner" />
        <p>Loading dashboard data…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="db-error">
        <div className="db-error-icon">⚠️</div>
        <h3>Dashboard Unavailable</h3>
        <p>{error}</p>
        <button className="db-retry-btn" onClick={load}>↺ Retry</button>
      </div>
    );
  }

  return (
    <div className="db-home">
      {/* ── Header ── */}
      <div className="db-header">
        <div>
          <h1 className="db-title">📊 Operations Dashboard</h1>
          <p className="db-subtitle">
            Real-time overview · Last updated{" "}
            {lastUpdated ? lastUpdated.toLocaleTimeString() : "—"}
          </p>
        </div>
        <div className="db-header-right">
          <PeriodSelector value={period} onChange={setPeriod} />
          <button className="db-refresh-btn" onClick={load} title="Refresh">
            ↺ Refresh
          </button>
        </div>
      </div>

      {/* ── KPI Row 1: Requests ── */}
      <section className="db-section">
        <h2 className="db-section-title">📋 Request Overview</h2>
        <div className="db-metrics-grid">
          {METRIC_KEYS_ROW1.map((k) => (
            <MetricCard key={k} metric={metrics?.[k]} />
          ))}
        </div>
      </section>

      {/* ── KPI Row 2: Performance ── */}
      <section className="db-section">
        <h2 className="db-section-title">⚡ Performance Indicators</h2>
        <div className="db-metrics-grid">
          {METRIC_KEYS_ROW2.map((k) => (
            <MetricCard key={k} metric={metrics?.[k]} />
          ))}
        </div>
      </section>

      {/* ── KPI Row 3: Fleet ── */}
      <section className="db-section">
        <h2 className="db-section-title">🚛 Fleet Status</h2>
        <div className="db-metrics-grid">
          {METRIC_KEYS_ROW3.map((k) => (
            <MetricCard key={k} metric={metrics?.[k]} />
          ))}
        </div>
      </section>

      {/* ── Charts Row 1: Trends + Status ── */}
      <div className="db-charts-row">
        <div className="db-chart-card db-chart-wide">
          <div className="db-chart-header">
            <h3 className="db-chart-title">📈 Request Trends</h3>
            <span className="db-chart-period">{period}</span>
          </div>
          <div className="db-chart-body">
            {trendsChartData ? (
              <Line data={trendsChartData} options={lineOpts} />
            ) : (
              <div className="db-empty">No trend data available</div>
            )}
          </div>
        </div>

        <div className="db-chart-card db-chart-narrow">
          <div className="db-chart-header">
            <h3 className="db-chart-title">🍩 Status Distribution</h3>
          </div>
          <div className="db-chart-body db-chart-body-sm">
            {statusChartData ? (
              <Doughnut data={statusChartData} options={doughnutOpts} />
            ) : (
              <div className="db-empty">No status data</div>
            )}
          </div>
          {statusDist?.labels && (
            <div className="db-status-legend">
              {statusDist.labels.map((l, i) => (
                <div key={l} className="db-legend-item">
                  <span className="db-legend-dot" style={{ background: statusDist.colors?.[i] }} />
                  <span className="db-legend-label">{l.replace(/_/g, " ")}</span>
                  <span className="db-legend-count">{statusDist.counts?.[i] ?? 0}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Charts Row 2: Waste + Fleet Gauge ── */}
      <div className="db-charts-row">
        <div className="db-chart-card db-chart-wide">
          <div className="db-chart-header">
            <h3 className="db-chart-title">♻️ Waste by Type</h3>
            <span className="db-chart-period">Last 30 days</span>
          </div>
          <div className="db-chart-body">
            {wasteChartData ? (
              <Bar data={wasteChartData} options={barOpts} />
            ) : (
              <div className="db-empty">No waste data available</div>
            )}
          </div>
        </div>

        <div className="db-chart-card db-chart-narrow">
          <div className="db-chart-header">
            <h3 className="db-chart-title">🚛 Fleet Utilization</h3>
          </div>
          <div className="db-gauge-center">
            <GaugeChart data={fleetUtil} />
          </div>
          <div className="db-fleet-stats">
            <div className="db-fleet-stat">
              <span style={{ color: "#10B981" }}>🟢</span>
              <div>
                <p className="db-fleet-stat-label">Active</p>
                <p className="db-fleet-stat-val">{metrics?.activeTrucks?.value ?? "—"}</p>
              </div>
            </div>
            <div className="db-fleet-stat">
              <span style={{ color: "#94A3B8" }}>⚪</span>
              <div>
                <p className="db-fleet-stat-label">Idle</p>
                <p className="db-fleet-stat-val">{metrics?.idleTrucks?.value ?? "—"}</p>
              </div>
            </div>
            <div className="db-fleet-stat">
              <span style={{ color: "#3B82F6" }}>♻️</span>
              <div>
                <p className="db-fleet-stat-label">Waste</p>
                <p className="db-fleet-stat-val" style={{ fontSize: 12 }}>
                  {metrics?.totalWasteCollected?.value ?? "—"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Charts Row 3: Efficiency Trend + Driver Performance ── */}
      <div className="db-charts-row">
        <div className="db-chart-card db-chart-wide">
          <div className="db-chart-header">
            <h3 className="db-chart-title">🎯 Collection Efficiency Trend</h3>
            <span className="db-chart-period">{period}</span>
          </div>
          <div className="db-chart-body">
            {efficiencyChartData ? (
              <Bar data={efficiencyChartData} options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label: (ctx) => ` Efficiency: ${Number(ctx.raw).toFixed(1)}%`,
                    },
                  },
                },
                scales: {
                  x: { grid: { display: false }, ticks: { font: { size: 10 } } },
                  y: { grid: { color: "rgba(0,0,0,0.04)" }, ticks: { font: { size: 10 } }, min: 0, max: 100 },
                },
              }} />
            ) : (
              <div className="db-empty">No efficiency trend data available</div>
            )}
          </div>
        </div>

        <div className="db-chart-card db-chart-narrow">
          <div className="db-chart-header">
            <h3 className="db-chart-title">🚛 Driver Tasks Completed</h3>
            <span className="db-chart-period">{period}</span>
          </div>
          <div className="db-chart-body db-chart-body-sm">
            {driverPerformanceChartData ? (
              <Line data={driverPerformanceChartData} options={lineOpts} />
            ) : (
              <div className="db-empty">No driver task trends</div>
            )}
          </div>
        </div>
      </div>

      {/* ── Section: Collection Hotspots Map ── */}
      <div className="db-chart-card db-map-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <div className="db-chart-header" style={{ marginBottom: 0 }}>
          <h3 className="db-chart-title">📍 Collection Hotspots Map</h3>
          <span className="db-chart-period">Last 30 days</span>
        </div>
        <div className="db-map-body" style={{ height: "380px", width: "100%", borderRadius: "12px", overflow: "hidden", border: "1px solid #e2e8f0" }}>
          <MapContainer center={[9.03, 38.74]} zoom={12} style={{ height: "100%", width: "100%" }}>
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            {hotspots.map((h, idx) => (
              <CircleMarker
                key={idx}
                center={[parseFloat(h.lat), parseFloat(h.lng)]}
                radius={Math.max(8, Math.min(24, (h.count || 0) * 2))}
                fillColor="#EF4444"
                color="#dc2626"
                weight={2}
                opacity={0.8}
                fillOpacity={0.45}
              >
                <Popup>
                  <div style={{ fontSize: "12px", padding: "2px" }}>
                    <strong style={{ display: "block", marginBottom: "4px" }}>{h.locationName || "Hotspot Zone"}</strong>
                    <span style={{ display: "block", marginBottom: "2px" }}><strong>Total Collections:</strong> {h.count}</span>
                    <span><strong>Waste Types:</strong> {h.wasteTypes?.join(", ") || "None"}</span>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      </div>

      {/* ── Bottom: Activities + Top Performers ── */}
      <div className="db-bottom-row">
        <div className="db-card db-card-wide">
          <div className="db-card-header">
            <h3 className="db-card-title">⚡ Recent Activities</h3>
            <span className="db-card-count">{activities.length} items</span>
          </div>
          <div className="db-activity-list">
            {activities.length === 0 ? (
              <div className="db-empty">No recent activities</div>
            ) : (
              activities.map((a) => <ActivityItem key={`${a.type}-${a.id}`} activity={a} />)
            )}
          </div>
        </div>

        <div className="db-card db-card-narrow">
          <div className="db-card-header">
            <h3 className="db-card-title">🏆 Top Performers</h3>
            <div className="db-performer-tabs">
              <button
                className={`db-performer-tab ${performerMetric === "requests" ? "active" : ""}`}
                onClick={() => setPerformerMetric("requests")}
              >
                Users
              </button>
              <button
                className={`db-performer-tab ${performerMetric === "drivers" ? "active" : ""}`}
                onClick={() => setPerformerMetric("drivers")}
              >
                Drivers
              </button>
            </div>
          </div>
          <div className="db-performer-list">
            {performers.length === 0 ? (
              <div className="db-empty">No performer data</div>
            ) : (
              performers.map((p, i) => (
                <PerformerCard key={p.id} performer={p} rank={i} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
