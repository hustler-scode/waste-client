import { useState, useEffect } from "react";
import { getMyTasks, startTask, skipTask, reportTaskIssue } from "../api/task";
import CompleteTaskModal from "./CompleteTaskModal";
import ReportIncidentModal from "./ReportIncidentModal";

export default function DriverDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completingTaskId, setCompletingTaskId] = useState(null);
  const [reportingTaskId, setReportingTaskId] = useState(null);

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

  const handleStart = async (id) => {
    try {
      await startTask(id);
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to start task.");
    }
  };

  const handleSkip = async (id) => {
    const reason = window.prompt("Enter reason for skipping:");
    if (reason) {
      try {
        await skipTask(id, reason);
        fetchTasks();
      } catch (err) {
        alert(err.response?.data?.message || "Failed to skip task.");
      }
    }
  };

  const handleReportIssue = (id) => {
    setReportingTaskId(id);
  };

  if (loading) return <div className="glass-card">Loading your routes...</div>;

  return (
    <div className="glass-card">
      <h3>My Active Routes</h3>
      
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
