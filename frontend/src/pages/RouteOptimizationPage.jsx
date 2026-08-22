import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { getTrucks } from "../api/truck";
import { getAllTasks } from "../api/task";
import { createRoute, optimizeRoute, applyOptimization, manualReorder, checkAIHealth } from "../api/route";
import "../styles/RouteOptimization.css";

// Fix leaflet default icon
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import toast from "../utils/toast";
L.Marker.prototype.options.icon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] });

// Numbered marker icons
const createNumberedIcon = (num, color = "#3b82f6") =>
  L.divIcon({
    className: "",
    html: `<div style="width:26px;height:26px;border-radius:50%;background:${color};color:white;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)">${num}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });

const truckIcon = L.divIcon({
  className: "",
  html: `<div style="font-size:24px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3))">🚛</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions && positions.length > 0) {
      map.fitBounds(positions, { padding: [60, 60] });
    }
  }, [positions, map]);
  return null;
}

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
}

export default function RouteOptimizationPage() {
  const navigate = useNavigate();
  const [trucks, setTrucks] = useState([]);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [tasks, setTasks] = useState([]);       // ordered task list
  const [route, setRoute] = useState(null);      // saved backend route
  const [optimizationResult, setOptimizationResult] = useState(null);
  const [routeType, setRouteType] = useState("draft"); // "draft" | "ai" | "manual"
  const [editMode, setEditMode] = useState(false);
  const [aiHealthy, setAiHealthy] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [routeName, setRouteName] = useState("");
  const [truckPos, setTruckPos] = useState(null);
  const [manualStartPos, setManualStartPos] = useState({ lat: "", lng: "" });
  const [roadPolyline, setRoadPolyline] = useState([]);
  const pollingRef = useRef(null);

  // Drag and drop state
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  // Computed polyline
  const polylinePositions = tasks.map(t => [parseFloat(t.pickupLat), parseFloat(t.pickupLng)]);
  const polylineColor = routeType === "ai" ? "#22c55e" : routeType === "manual" ? "#f97316" : "#94a3b8";

  // Compute active start position
  const activeStartPos = (manualStartPos.lat && manualStartPos.lng)
    ? { lat: parseFloat(manualStartPos.lat), lng: parseFloat(manualStartPos.lng) }
    : truckPos;

  // Fit bounds: truck + stops
  const allPositions = activeStartPos ? [[activeStartPos.lat, activeStartPos.lng], ...polylinePositions] : polylinePositions;

  // Fetch road path from OSRM
  useEffect(() => {
    if (allPositions.length < 2) {
      setRoadPolyline([]);
      return;
    }

    const fetchRoads = async () => {
      try {
        const coordsStr = allPositions.map(pos => `${pos[1]},${pos[0]}`).join(";");
        const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=geojson`);
        const data = await res.json();
        
        if (data.routes && data.routes.length > 0) {
          const coords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
          setRoadPolyline(coords);
        } else {
          setRoadPolyline(allPositions);
        }
      } catch (err) {
        console.error("Failed to fetch road path", err);
        setRoadPolyline(allPositions);
      }
    };

    fetchRoads();
  }, [JSON.stringify(allPositions)]);

  // Fetch stats
  const totalDistanceKm = optimizationResult?.totalDistanceKm?.toFixed(2) ?? "—";
  const totalDurationMin = optimizationResult?.estimatedDurationMin ?? null;
  const totalWasteKg = optimizationResult?.totalWasteKg?.toFixed(1) ?? tasks.reduce((s, t) => s + (t.quantityKg ?? 0), 0).toFixed(1);

  // Load trucks
  useEffect(() => {
    getTrucks({ pageSize: 100 }).then(r => setTrucks(r.items ?? r)).catch(console.error);
    checkAIHealth().then(r => setAiHealthy(r.isHealthy)).catch(() => setAiHealthy(false));
  }, []);

  // Poll truck GPS every 10 seconds
  useEffect(() => {
    if (!selectedTruck) return;
    const fetchTruckPos = () => {
      if (selectedTruck.currentLat && selectedTruck.currentLng) {
        setTruckPos({ lat: parseFloat(selectedTruck.currentLat), lng: parseFloat(selectedTruck.currentLng) });
      }
    };
    fetchTruckPos();
    pollingRef.current = setInterval(fetchTruckPos, 10000);
    return () => clearInterval(pollingRef.current);
  }, [selectedTruck]);

  // Load tasks for selected truck
  const handleSelectTruck = async (truck) => {
    setSelectedTruck(truck);
    setTasks([]);
    setRoute(null);
    setOptimizationResult(null);
    setRouteType("draft");
    setLoadingTasks(true);
    try {
      const result = await getAllTasks({ truckId: truck.id, pageSize: 100 });
      const items = result.items ?? result;
      // Only show pending/started tasks
      const activeTasks = items.filter(t => t.status === "pending" || t.status === "started" || t.status === "en_route");
      // Map to route task shape
      setTasks(activeTasks.map(t => ({
        taskId: t.id,
        requestId: t.requestId,
        pickupLat: t.request?.pickupLat ?? 0,
        pickupLng: t.request?.pickupLng ?? 0,
        pickupAddress: t.request?.pickupAddress ?? "Unknown",
        priority: t.request?.priority ?? "normal",
        wasteType: t.request?.wasteTypeName ?? "",
        quantityKg: t.request?.quantityKg ?? 0,
        status: t.status,
      })));
    } catch (err) {
      console.error("Failed to load tasks", err);
    } finally {
      setLoadingTasks(false);
    }
  };

  // Frontend TSP Optimize via OSRM
  const handleOptimize = async () => {
    if (tasks.length === 0) return toast.success("No tasks to optimize.");
    
    const startLng = activeStartPos?.lng ?? 38.74;
    const startLat = activeStartPos?.lat ?? 9.03;

    setLoadingAI(true);
    try {
      // 1. Build coords array: start + tasks
      const coords = [
        [startLng, startLat],
        ...tasks.map(t => [parseFloat(t.pickupLng), parseFloat(t.pickupLat)])
      ];
      const coordsStr = coords.map(c => `${c[0]},${c[1]}`).join(";");
      
      // 2. Call OSRM /trip
      // source=first ensures the trip starts at activeStartPos
      // roundtrip=false ensures it doesn't force returning to startPos
      const res = await fetch(`https://router.project-osrm.org/trip/v1/driving/${coordsStr}?source=first&roundtrip=false`);
      const data = await res.json();

      if (data.code !== "Ok") {
        throw new Error(data.message || "OSRM optimization failed.");
      }

      // 3. Update stats
      setOptimizationResult({
        totalDistanceKm: data.trips[0].distance / 1000,
        estimatedDurationMin: data.trips[0].duration / 60,
        metadata: { optimized_by: "osrm_frontend" }
      });

      // 4. Reorder tasks
      const orderedTasks = tasks.map((t, idx) => {
        // data.waypoints matches input order. input index 0 is startPos.
        return {
          ...t,
          optimalOrder: data.waypoints[idx + 1].waypoint_index
        };
      }).sort((a, b) => a.optimalOrder - b.optimalOrder);

      setTasks(orderedTasks);
      setRouteType("ai");

    } catch (err) {
      console.error("OSRM TSP failed", err);
      toast.error(err.message || "Optimization failed.");
    } finally {
      setLoadingAI(false);
    }
  };

  // Apply route (create in backend)
  const handleApply = async () => {
    if (tasks.length === 0) return toast.success("No tasks to apply.");
    setShowCreateModal(true);
  };

  const handleConfirmCreate = async () => {
    try {
      const created = await createRoute({
        name: routeName || `Route - ${selectedTruck.plateNumber} - ${new Date().toLocaleDateString()}`,
        routeDate: new Date().toISOString().split("T")[0],
        taskIds: tasks.map(t => t.taskId),
      });
      setRoute(created);
      // Now apply the optimized order
      await applyOptimization(created.id, tasks.map(t => t.taskId));
      setShowCreateModal(false);
      setRouteName("");
      toast.success(`Route #${created.id} created and saved!`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create route.");
    }
  };

  // Manual reorder via drag-and-drop
  const handleDragStart = (idx) => { dragItem.current = idx; };
  const handleDragEnter = (idx) => { dragOverItem.current = idx; setDragOverIdx(idx); };
  const handleDragEnd = async () => {
    const from = dragItem.current;
    const to = dragOverItem.current;
    if (from === null || to === null || from === to) {
      dragItem.current = null; dragOverItem.current = null; setDragOverIdx(null); return;
    }
    const updated = [...tasks];
    const [moved] = updated.splice(from, 1);
    updated.splice(to, 0, moved);
    setTasks(updated);
    setRouteType("manual");
    setOptimizationResult(prev => prev ? { ...prev, totalDistanceKm: null, estimatedDurationMin: null } : null);
    dragItem.current = null; dragOverItem.current = null; setDragOverIdx(null);

    // Persist to backend if route exists
    if (route) {
      try {
        await manualReorder({ routeId: route.id, taskIdsInOrder: updated.map(t => t.taskId) });
      } catch (e) { console.error("Failed to persist manual reorder", e); }
    }
  };

  // Reset
  const handleReset = () => {
    setTasks([]);
    setRoute(null);
    setOptimizationResult(null);
    setRouteType("draft");
    if (selectedTruck) handleSelectTruck(selectedTruck);
  };

  return (
    <div className="route-page">
      {/* ====== LEFT PANEL ====== */}
      <div className="route-left-panel">
        <div className="route-panel-header">
          <h4>🚚 Fleet Selection</h4>
          <p>Select a truck to load tasks</p>
        </div>
        <div className="route-panel-body">
          {trucks.length === 0 ? (
            <div className="empty-state"><div className="icon">🚛</div><p>No trucks found</p></div>
          ) : (
            trucks.map(truck => (
              <div
                key={truck.id}
                className={`truck-item ${selectedTruck?.id === truck.id ? "selected" : ""}`}
                onClick={() => handleSelectTruck(truck)}
              >
                <span className="truck-item-icon">🚛</span>
                <div className="truck-item-info">
                  <div className="truck-plate">{truck.plateNumber}</div>
                  <div className="truck-meta">{truck.assignedDriverName || "No driver"}</div>
                </div>
                <span className={`truck-status-badge ${truck.status}`}>{truck.status?.replace("_", " ")}</span>
              </div>
            ))
          )}

          {selectedTruck && (
            <>
              <div style={{ borderTop: "1px solid #e2e8f0", margin: "12px 0 8px 0", paddingTop: "12px" }}>
                <div className="route-panel-header" style={{ borderRadius: "8px", marginBottom: "8px" }}>
                  <h4>📍 Start Location</h4>
                  <p>Click on map or enter manually</p>
                </div>
                <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
                  <input
                    type="number"
                    step="0.000001"
                    placeholder="Lat (e.g. 9.03)"
                    value={manualStartPos.lat}
                    onChange={(e) => setManualStartPos({ ...manualStartPos, lat: e.target.value })}
                    style={{ flex: 1, padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
                  />
                  <input
                    type="number"
                    step="0.000001"
                    placeholder="Lng (e.g. 38.74)"
                    value={manualStartPos.lng}
                    onChange={(e) => setManualStartPos({ ...manualStartPos, lng: e.target.value })}
                    style={{ flex: 1, padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
                  />
                  <button
                    onClick={() => setManualStartPos({ lat: "", lng: "" })}
                    style={{ padding: "8px", background: "#ef4444", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
                    title="Clear Manual Start Point"
                  >
                    ✕
                  </button>
                </div>
                {(!manualStartPos.lat || !manualStartPos.lng) && (
                  <p style={{ fontSize: "12px", color: "#64748b" }}>* Defaulting to Truck's current GPS position.</p>
                )}
              </div>

              <div style={{ borderTop: "1px solid #e2e8f0", margin: "12px 0 8px 0", paddingTop: "12px" }}>
                <div className="route-panel-header" style={{ borderRadius: "8px", marginBottom: "8px" }}>
                  <h4>📋 Task Stops ({tasks.length})</h4>
                  {editMode && <p>Drag tasks to reorder</p>}
                </div>
              </div>
              {loadingTasks ? (
                <div className="empty-state"><p>Loading tasks...</p></div>
              ) : tasks.length === 0 ? (
                <div className="empty-state"><div className="icon">📦</div><p>No active tasks for this truck</p></div>
              ) : (
                tasks.map((task, idx) => (
                  <div
                    key={task.taskId}
                    className={`task-list-item ${dragOverIdx === idx ? "drag-over" : ""}`}
                    draggable={editMode}
                    onDragStart={() => editMode && handleDragStart(idx)}
                    onDragEnter={() => editMode && handleDragEnter(idx)}
                    onDragEnd={handleDragEnd}
                    onDragOver={e => e.preventDefault()}
                  >
                    <div className="task-order-badge" style={{ background: routeType === "ai" ? "#22c55e" : routeType === "manual" ? "#f97316" : "#94a3b8" }}>
                      {idx + 1}
                    </div>
                    <div className="task-info">
                      <div className="task-address">{task.pickupAddress}</div>
                      <div className="task-meta">
                        <span className={`priority-badge ${task.priority}`}>{task.priority}</span>
                        {task.quantityKg > 0 && <span style={{ marginLeft: 4 }}>{task.quantityKg} kg</span>}
                        {task.distanceFromPrevious > 0 && <span style={{ marginLeft: 4 }}>↔ {task.distanceFromPrevious?.toFixed(1)} km</span>}
                      </div>
                    </div>
                    {editMode && <span className="drag-handle">⠿</span>}
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>

      {/* ====== CENTER MAP ====== */}
      <div className="route-map-panel">
        {polylinePositions.length > 0 && (
          <div className="map-overlay-badge">
            <span className="dot" style={{ background: polylineColor }}></span>
            {routeType === "ai" ? "AI Optimized Route" : routeType === "manual" ? "Manually Edited Route" : "Draft Route"}
          </div>
        )}
        <div className={`ai-health-badge ${aiHealthy ? "online" : "offline"}`}>
          {aiHealthy === null ? "🔄 Checking AI..." : aiHealthy ? "🤖 AI Online" : "⚠️ AI Offline (Fallback Active)"}
        </div>

        <MapContainer center={[9.03, 38.74]} zoom={12} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {allPositions.length > 1 && <FitBounds positions={allPositions} />}

          <MapClickHandler onMapClick={(latlng) => setManualStartPos({ lat: latlng.lat.toFixed(6), lng: latlng.lng.toFixed(6) })} />

          {/* Truck marker */}
          {truckPos && (
            <Marker position={[truckPos.lat, truckPos.lng]} icon={truckIcon}>
              <Tooltip permanent={!manualStartPos.lat} direction="top" offset={[0, -12]}>
                🚛 {selectedTruck?.plateNumber}
              </Tooltip>
            </Marker>
          )}

          {/* Manual Start Marker */}
          {manualStartPos.lat && manualStartPos.lng && (
            <Marker position={[parseFloat(manualStartPos.lat), parseFloat(manualStartPos.lng)]} icon={createNumberedIcon("S", "#ef4444")}>
              <Tooltip permanent direction="top" offset={[0, -12]}>
                📍 Custom Start Point
              </Tooltip>
            </Marker>
          )}

          {/* Polyline */}
          {roadPolyline.length > 1 && (
            <Polyline positions={roadPolyline} color={polylineColor} weight={4} dashArray={routeType === "draft" ? "6,6" : null} />
          )}

          {/* Task markers */}
          {tasks.map((task, idx) => (
            <Marker key={task.taskId} position={[parseFloat(task.pickupLat), parseFloat(task.pickupLng)]} icon={createNumberedIcon(idx + 1, polylineColor)}>
              <Tooltip>
                <strong>Stop {idx + 1}:</strong> {task.pickupAddress}<br />
                Priority: {task.priority} | {task.quantityKg} kg
              </Tooltip>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* ====== RIGHT PANEL ====== */}
      <div className="route-right-panel">
        <div className="route-panel-header">
          <h4>⚙️ Route Controls</h4>
          <p>{selectedTruck ? selectedTruck.plateNumber : "No truck selected"}</p>
        </div>

        <div className="route-controls">
          <button className="route-btn btn-ai" onClick={handleOptimize} disabled={!selectedTruck || tasks.length === 0 || loadingAI}>
            🤖 {loadingAI ? "Optimizing..." : "Optimize Route (AI)"}
          </button>
          <button className="route-btn btn-apply" onClick={handleApply} disabled={!selectedTruck || tasks.length === 0}>
            ✅ Apply & Save Route
          </button>
          <button className={`route-btn btn-edit ${editMode ? "active" : ""}`} onClick={() => setEditMode(e => !e)} disabled={tasks.length === 0}>
            ✏️ {editMode ? "Exit Edit Mode" : "Edit Mode (Drag)"}
          </button>
          <button className="route-btn btn-reset" onClick={handleReset} disabled={!selectedTruck}>
            🔄 Reset Route
          </button>
          <button className="route-btn btn-history" onClick={() => navigate("/dashboard/routes/history")}>
            📜 View Route History
          </button>
        </div>

        <div className="route-stats">
          <h5>📊 Route Summary</h5>

          <div className="stat-card">
            <span className="stat-icon">📍</span>
            <div className="stat-body">
              <p className="stat-label">Total Stops</p>
              <p className="stat-value">{tasks.length}</p>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">📏</span>
            <div className="stat-body">
              <p className="stat-label">Est. Distance</p>
              <p className="stat-value">{totalDistanceKm} km</p>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">⏱️</span>
            <div className="stat-body">
              <p className="stat-label">Est. Duration</p>
              <p className="stat-value">{totalDurationMin ? `${Math.floor(totalDurationMin / 60)}h ${totalDurationMin % 60}m` : "—"}</p>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">🗑️</span>
            <div className="stat-body">
              <p className="stat-label">Total Waste</p>
              <p className="stat-value">{totalWasteKg} kg</p>
            </div>
          </div>

          {route && (
            <div className="stat-card" style={{ borderColor: "#22c55e" }}>
              <span className="stat-icon">✅</span>
              <div className="stat-body">
                <p className="stat-label">Saved Route</p>
                <p className="stat-value">#{route.id}</p>
              </div>
            </div>
          )}

          {optimizationResult && (
            <div className="optimization-note">
              {optimizationResult.metadata?.optimized_by === "osrm_frontend"
                ? "✅ OSRM TSP route applied"
                : optimizationResult.metadata?.optimized_by === "fallback"
                ? "⚠️ Used fallback optimization (AI offline)"
                : "✅ AI-optimized route applied"}
            </div>
          )}
        </div>
      </div>

      {/* ====== Create Route Modal ====== */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>💾 Save Route</h3>
            <label style={{ fontSize: 13, fontWeight: 600 }}>Route Name (optional)</label>
            <input
              type="text"
              value={routeName}
              onChange={e => setRouteName(e.target.value)}
              placeholder={`Route - ${selectedTruck?.plateNumber}`}
              style={{ marginBottom: 16 }}
            />
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={handleConfirmCreate} style={{ flex: 1, background: "#22c55e", color: "white" }}>Save Route</button>
              <button onClick={() => setShowCreateModal(false)} style={{ flex: 1, background: "#9ca3af", color: "white" }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
