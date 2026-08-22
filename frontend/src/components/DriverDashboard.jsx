import { useState, useEffect, useRef } from "react";
import { getMyTasks, startTask, skipTask, reportTaskIssue } from "../api/task";
import CompleteTaskModal from "./CompleteTaskModal";
import ReportIncidentModal from "./ReportIncidentModal";
import toast from "../utils/toast";
import { sendDriverLocation } from "../services/signalrService";
import { MapPin, MapPinOff } from "lucide-react";

export default function DriverDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completingTaskId, setCompletingTaskId] = useState(null);
  const [reportingTaskId, setReportingTaskId] = useState(null);
  const [isSharingLocation, setIsSharingLocation] = useState(false);
  const watchIdRef = useRef(null);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const data = await getMyTasks();
      setTasks(data);
    } catch (err) {
      console.error("Failed to fetch my tasks", err);
      // We don't alert here because if they are not a driver, it just returns a 400.
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    if (isSharingLocation) {
      if ("geolocation" in navigator) {
        watchIdRef.current = navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            sendDriverLocation(latitude, longitude);
          },
          (error) => {
            console.error("Error watching position", error);
            toast.error("Could not get location. Please allow location access.");
            setIsSharingLocation(false);
          },
          { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
        );
        toast.success("Location sharing enabled.");
      } else {
        toast.error("Geolocation is not supported by your browser.");
        setIsSharingLocation(false);
      }
    } else {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
        toast.success("Location sharing disabled.");
      }
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [isSharingLocation]);

  const handleStart = async (id) => {
    try {
      await startTask(id);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to start task.");
    }
  };

  const handleSkip = async (id) => {
    const reason = window.prompt("Enter reason for skipping:");
    if (reason) {
      try {
        await skipTask(id, reason);
        fetchTasks();
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to skip task.");
      }
    }
  };

  const handleReportIssue = (id) => {
    setReportingTaskId(id);
  };

  if (loading) return <div className="glass-card" style={{ width: "100%", boxSizing: "border-box" }}>Loading your routes...</div>;

  return (
    <div className="glass-card" style={{ width: "100%", boxSizing: "border-box" }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0 }}>My Active Routes</h3>
        <button 
          onClick={() => setIsSharingLocation(!isSharingLocation)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: isSharingLocation ? '#16a34a' : '#4b5563',
            color: 'white',
            border: 'none',
            padding: '10px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'background-color 0.2s'
          }}
        >
          {isSharingLocation ? <MapPin size={18} /> : <MapPinOff size={18} />}
          {isSharingLocation ? "Stop Sharing Location" : "Share My Location"}
        </button>
      </div>
      
      {tasks.length === 0 ? (
        <p>You have no active tasks currently assigned to you.</p>
      ) : (
        <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {tasks.map(t => (
            <div key={t.id} style={{ 
              border: '1px solid #ddd', 
              borderRadius: '8px', 
              padding: '15px',
              backgroundColor: t.status === 'started' || t.status === 'en_route' ? '#eff6ff' : 'white',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <strong>Task #{t.id}</strong>
                <span style={{ 
                  textTransform: 'capitalize', 
                  color: t.status === 'pending' ? 'orange' : '#3b82f6',
                  fontWeight: 'bold'
                }}>
                  {t.status.replace('_', ' ')}
                </span>
              </div>
              
              <div style={{ fontSize: '14px', marginBottom: '15px', color: '#555' }}>
                <p><strong>Address:</strong> {t.request.pickupAddress}</p>
                <p><strong>Waste Type:</strong> {t.request.wasteTypeName} ({t.request.quantityKg} kg)</p>
                <p><strong>Priority:</strong> {t.request.priority}</p>
                <p><strong>Date:</strong> {new Date(t.request.preferredDate).toLocaleDateString()}</p>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {t.status === 'pending' && (
                  <button onClick={() => handleStart(t.id)} style={{ flex: 1, backgroundColor: '#3b82f6', padding: '8px' }}>
                    ▶ Start Route
                  </button>
                )}
                
                {(t.status === 'started' || t.status === 'en_route') && (
                  <button onClick={() => setCompletingTaskId(t.id)} style={{ flex: 1, backgroundColor: '#22c55e', padding: '8px' }}>
                    ✅ Complete
                  </button>
                )}

                <button onClick={() => handleSkip(t.id)} style={{ flex: 1, backgroundColor: '#f59e0b', padding: '8px' }}>
                  ⏭ Skip
                </button>
                <button onClick={() => handleReportIssue(t.id)} style={{ flex: 1, backgroundColor: '#ef4444', padding: '8px' }}>
                  ⚠️ Issue
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {completingTaskId && (
        <CompleteTaskModal 
          taskId={completingTaskId} 
          onClose={() => setCompletingTaskId(null)} 
          onSuccess={() => {
            setCompletingTaskId(null);
            fetchTasks();
          }} 
        />
      )}

      {reportingTaskId && (
        <ReportIncidentModal
          taskId={reportingTaskId}
          onClose={() => setReportingTaskId(null)}
          onSuccess={() => {
            setReportingTaskId(null);
            fetchTasks();
          }}
        />
      )}
    </div>
  );
}
