import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { getAllRoutes, getRouteById, getRouteSummary, deleteRoute, exportRoute, startRoute, completeRoute, updateRouteStatus, reorderTask, removeTaskFromRoute } from "../api/route";
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import toast from "../utils/toast";

L.Marker.prototype.options.icon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] });

const createNumberedIcon = (num) =>
  L.divIcon({
    className: "",
    html: `<div style="width:24px;height:24px;border-radius:50%;background:#64748b;color:white;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)">${num}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

const STATUS_COLORS = {
  draft: { bg: "#f1f5f9", color: "#64748b", label: "Draft" },
  active: { bg: "#dbeafe", color: "#1d4ed8", label: "Active" },
  completed: { bg: "#d1fae5", color: "#065f46", label: "Completed" },
  cancelled: { bg: "#fee2e2", color: "#991b1b", label: "Cancelled" },
};

export default function RouteHistoryPage() {
  const [routes, setRoutes] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [routeDetails, setRouteDetails] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [roadPolyline, setRoadPolyline] = useState([]);

  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 10,
    status: "",
    dateFrom: "",
    dateTo: "",
  });
  const [totalCount, setTotalCount] = useState(0);

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const result = await getAllRoutes(filters);
      setRoutes(result.items ?? []);
      setTotalCount(result.totalCount ?? 0);
    } catch (err) {
      console.error("Failed to fetch routes", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const s = await getRouteSummary(filters.dateFrom || undefined, filters.dateTo || undefined);
      setSummary(s);
    } catch (err) {
      console.error("Failed to fetch route summary", err);
    }
  };

  useEffect(() => { fetchRoutes(); fetchSummary(); }, [filters]);

  const handleViewOnMap = async (route) => {
    setSelectedRoute(route);
    setShowMap(true);
    setRoadPolyline([]); // Reset
    try {
      const details = await getRouteById(route.id);
      setRouteDetails(details);
    } catch (err) {
      toast.error("Failed to load route details.");
    }
  };

  // Fetch road path from OSRM
  useEffect(() => {
    if (!routeDetails || !routeDetails.tasks || routeDetails.tasks.length < 2) {
      setRoadPolyline([]);
      return;
    }
    
    const fetchRoads = async () => {
      try {
        const coordsStr = routeDetails.tasks.map(t => `${t.pickupLng},${t.pickupLat}`).join(";");
        const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=geojson`);
        const data = await res.json();
        
        if (data.routes && data.routes.length > 0) {
          const coords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
          setRoadPolyline(coords);
        } else {
          setRoadPolyline(routeDetails.tasks.map(t => [parseFloat(t.pickupLat), parseFloat(t.pickupLng)]));
        }
      } catch (err) {
        console.error("Failed to fetch road path", err);
        setRoadPolyline(routeDetails.tasks.map(t => [parseFloat(t.pickupLat), parseFloat(t.pickupLng)]));
      }
    };
    
    fetchRoads();
  }, [routeDetails]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this route? This will unassign all tasks.")) return;
    try {
      await deleteRoute(id);
      fetchRoutes();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete route.");
    }
  };

  const handleExport = async (id) => {
    try {
      const blob = await exportRoute(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `route_${id}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error("Export failed.");
    }
  };

  const handleStartRoute = async (id) => {
    if (!window.confirm("Start this route?")) return;
    try {
      await startRoute(id);
      toast.success("Route started successfully!");
      fetchRoutes();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to start route.");
    }
  };

  const handleCompleteRoute = async (id) => {
    if (!window.confirm("Complete this route? Ensure all tasks are completed first.")) return;
    try {
      await completeRoute(id);
      toast.success("Route completed successfully!");
      fetchRoutes();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to complete route.");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateRouteStatus(id, status);
      fetchRoutes();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status.");
    }
  };

  const handleReorder = async (routeId, taskId, currentOrder, direction) => {
    const newOrder = direction === "up" ? currentOrder - 1 : currentOrder + 1;
    if (newOrder < 0 || newOrder >= routeDetails.tasks.length) return;
    try {
      await reorderTask(routeId, { taskId, newOrder });
      const details = await getRouteById(routeId);
      setRouteDetails(details);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reorder task.");
    }
  };

  const handleRemoveTask = async (routeId, taskId) => {
    if (!window.confirm("Remove this task from the route?")) return;
    try {
      await removeTaskFromRoute(routeId, taskId);
      const details = await getRouteById(routeId);
      setRouteDetails(details);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove task.");
    }
  };

  const totalPages = Math.ceil(totalCount / filters.pageSize);

  return (
    <div className="glass-card" style={{ width: "100%", boxSizing: "border-box", overflowX: "auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h3>📜 Route History</h3>
        <a href="/dashboard/routes/optimization" style={{ background: "#4f46e5", color: "white", padding: "8px 16px", borderRadius: 8, fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
          + New Route
        </a>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 24 }}>
          {[
            { icon: "🗺️", label: "Total Routes", value: summary.totalRoutes },
            { icon: "🟢", label: "Active", value: summary.activeRoutes },
            { icon: "✅", label: "Completed", value: summary.completedRoutes },
            { icon: "📏", label: "Total Distance", value: `${(summary.totalDistanceKm ?? 0).toFixed(1)} km` },
            { icon: "📦", label: "Tasks Done", value: summary.totalTasksCompleted },
          ].map(s => (
            <div key={s.label} style={{ background: "#f8fafc", borderRadius: 8, padding: "12px 14px", border: "1px solid #e2e8f0" }}>
              <div style={{ fontSize: 20 }}>{s.icon}</div>
              <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>{s.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#1e293b" }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value, page: 1 })}>
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input type="date" value={filters.dateFrom} onChange={e => setFilters({ ...filters, dateFrom: e.target.value, page: 1 })} style={{ width: "auto" }} />
        <input type="date" value={filters.dateTo} onChange={e => setFilters({ ...filters, dateTo: e.target.value, page: 1 })} style={{ width: "auto" }} />
      </div>

      {/* Routes Table */}
      {loading ? (
        <p>Loading routes...</p>
      ) : routes.length === 0 ? (
        <p style={{ textAlign: "center", color: "#94a3b8", padding: 32 }}>No routes found. Create your first route from the Route Optimization page.</p>
      ) : (
        <table className="user-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Date</th>
              <th>Status</th>
              <th>Tasks</th>
              <th>Distance</th>
              <th>Optimized By</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {routes.map(r => {
              const statusStyle = STATUS_COLORS[r.status] ?? STATUS_COLORS.draft;
              return (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  <td><strong>{r.name}</strong></td>
                  <td>{new Date(r.routeDate).toLocaleDateString()}</td>
                  <td>
                    <span style={{ background: statusStyle.bg, color: statusStyle.color, padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
                      {statusStyle.label}
                    </span>
                  </td>
                  <td>{r.tasks?.length ?? 0} stops</td>
                  <td>{r.totalDistanceKm ? `${r.totalDistanceKm.toFixed(1)} km` : "—"}</td>
                  <td>{r.optimizedBy || "—"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button onClick={() => handleViewOnMap(r)} style={{ padding: "4px 10px", fontSize: 12, background: "#3b82f6", color: "white", border: "none", borderRadius: 6, cursor: "pointer" }}>
                        🗺️ Map
                      </button>
                      <button onClick={() => handleExport(r.id)} style={{ padding: "4px 10px", fontSize: 12, background: "#10b981", color: "white", border: "none", borderRadius: 6, cursor: "pointer" }}>
                        ⬇ CSV
                      </button>
                      
                      {r.status === "draft" && (
                        <button onClick={() => handleStartRoute(r.id)} style={{ padding: "4px 10px", fontSize: 12, background: "#1d4ed8", color: "white", border: "none", borderRadius: 6, cursor: "pointer" }}>
                          ▶ Start
                        </button>
                      )}
                      {r.status === "active" && (
                        <button onClick={() => handleCompleteRoute(r.id)} style={{ padding: "4px 10px", fontSize: 12, background: "#065f46", color: "white", border: "none", borderRadius: 6, cursor: "pointer" }}>
                          ✅ Complete
                        </button>
                      )}

                      <select 
                        value={r.status} 
                        onChange={(e) => handleStatusChange(r.id, e.target.value)}
                        style={{ padding: "2px 6px", fontSize: 12, borderRadius: 6, border: "1px solid #ccc" }}
                      >
                        <option value="draft">Draft</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>

                      <button onClick={() => handleDelete(r.id)} style={{ padding: "4px 10px", fontSize: 12, background: "#ef4444", color: "white", border: "none", borderRadius: 6, cursor: "pointer" }}>
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
          <button disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>Previous</button>
          <span>Page {filters.page} of {totalPages}</span>
          <button disabled={filters.page >= totalPages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next</button>
        </div>
      )}

      {/* Map Modal */}
      {showMap && selectedRoute && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000 }}>
          <div style={{ width: "90vw", maxWidth: 900, height: "80vh", background: "white", borderRadius: 12, overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
            <div style={{ padding: "12px 16px", background: "#1e3a5f", color: "white", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <strong>{selectedRoute.name}</strong>
                <span style={{ marginLeft: 10, fontSize: 12, opacity: 0.8 }}>
                  {routeDetails?.tasks?.length ?? 0} stops · {selectedRoute.totalDistanceKm?.toFixed(1) ?? "—"} km
                </span>
              </div>
              <button onClick={() => { setShowMap(false); setRouteDetails(null); }} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "white", padding: "6px 12px", borderRadius: 6, cursor: "pointer" }}>
                ✕ Close
              </button>
            </div>
            <div style={{ flex: 1, display: "flex" }}>
              {/* Sidebar for tasks */}
              <div style={{ width: "300px", background: "#f8fafc", borderRight: "1px solid #e2e8f0", overflowY: "auto", padding: "10px" }}>
                <h4 style={{ margin: "0 0 10px 0", fontSize: "14px", color: "#333" }}>Route Tasks</h4>
                {routeDetails?.tasks?.length === 0 && <p style={{ fontSize: "12px", color: "#666" }}>No tasks in this route.</p>}
                {routeDetails?.tasks?.map((task, idx) => (
                  <div key={task.id} style={{ background: "white", padding: "10px", borderRadius: "6px", marginBottom: "8px", border: "1px solid #e2e8f0", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "4px" }}>
                      <strong style={{ fontSize: "13px" }}>{idx + 1}. {task.pickupAddress}</strong>
                      <span style={{ fontSize: "11px", background: "#e2e8f0", padding: "2px 6px", borderRadius: "10px" }}>{task.priority}</span>
                    </div>
                    <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "8px" }}>
                      Waste: {task.wasteType} ({task.quantityKg}kg)
                    </div>
                    {selectedRoute.status === "draft" && (
                      <div style={{ display: "flex", gap: "4px", justifyContent: "flex-end" }}>
                        <button onClick={() => handleReorder(selectedRoute.id, task.id, idx, "up")} disabled={idx === 0} style={{ padding: "2px 6px", fontSize: "11px", background: "#e2e8f0", border: "none", borderRadius: "4px", cursor: idx === 0 ? "not-allowed" : "pointer" }}>↑</button>
                        <button onClick={() => handleReorder(selectedRoute.id, task.id, idx, "down")} disabled={idx === routeDetails.tasks.length - 1} style={{ padding: "2px 6px", fontSize: "11px", background: "#e2e8f0", border: "none", borderRadius: "4px", cursor: idx === routeDetails.tasks.length - 1 ? "not-allowed" : "pointer" }}>↓</button>
                        <button onClick={() => handleRemoveTask(selectedRoute.id, task.id)} style={{ padding: "2px 6px", fontSize: "11px", background: "#ef4444", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Remove</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              {/* Map Container */}
              <div style={{ flex: 1, position: "relative" }}>
                {routeDetails ? (
                  <MapContainer center={[9.03, 38.74]} zoom={12} style={{ height: "100%", width: "100%" }}>
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {roadPolyline.length > 1 && (
                      <Polyline
                        positions={roadPolyline}
                        color={selectedRoute?.status === "draft" ? "#94a3b8" : "#22c55e"} weight={4}
                      />
                    )}
                    {routeDetails.tasks?.map((task, idx) => (
                      <Marker key={task.id} position={[parseFloat(task.pickupLat), parseFloat(task.pickupLng)]} icon={createNumberedIcon(idx + 1)}>
                        <Tooltip>
                          <strong>Stop {idx + 1}:</strong> {task.pickupAddress}<br />
                          {task.userName} · {task.priority}
                        </Tooltip>
                      </Marker>
                    ))}
                  </MapContainer>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
                    <p>Loading map...</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
