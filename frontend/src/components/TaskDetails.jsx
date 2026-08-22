import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getTaskById } from "../api/task";
import { getIncidentsByTask } from "../api/incident";
import ReportIncidentModal from "./ReportIncidentModal";
import toast from "../utils/toast";

export default function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReportModal, setShowReportModal] = useState(false);

  const fetchTaskAndIncidents = async () => {
    try {
      const [taskData, incidentData] = await Promise.all([
        getTaskById(id),
        getIncidentsByTask(id)
      ]);
      setTask(taskData);
      setIncidents(incidentData || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load task details and incidents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskAndIncidents();
  }, [id]);

  if (loading) return <p>Loading task details...</p>;
  if (!task) return <p>Task not found.</p>;

  return (
    <div className="roles-table-card" style={{ padding: '20px' }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: '20px', padding: '8px 12px', backgroundColor: '#6b7280', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
        &larr; Back
      </button>
      <h2>Task Details: #{task.id}</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
        <div style={{ backgroundColor: 'rgba(0,0,0,0.02)', padding: '15px', borderRadius: '8px' }}>
          <h4>General Info</h4>
          <p><strong>Status:</strong> <span style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>{task.status.replace('_', ' ')}</span></p>
          <p><strong>Assigned At:</strong> {new Date(task.assignedAt).toLocaleString()}</p>
          <p><strong>Started At:</strong> {task.startedAt ? new Date(task.startedAt).toLocaleString() : 'N/A'}</p>
          <p><strong>Completed At:</strong> {task.completedAt ? new Date(task.completedAt).toLocaleString() : 'N/A'}</p>
          <p><strong>Route Order:</strong> {task.routeOrder || 'N/A'}</p>
        </div>
        
        <div style={{ backgroundColor: 'rgba(0,0,0,0.02)', padding: '15px', borderRadius: '8px' }}>
          <h4>Assignment</h4>
          <p><strong>Driver:</strong> {task.driverName}</p>
          <p><strong>Driver ID:</strong> {task.driverId}</p>
          <p><strong>Truck Plate:</strong> {task.truckPlate}</p>
          <p><strong>Truck ID:</strong> {task.truckId}</p>
        </div>
        
        {task.request && (
          <div style={{ backgroundColor: 'rgba(0,0,0,0.02)', padding: '15px', borderRadius: '8px', gridColumn: '1 / -1' }}>
            <h4>Pickup Request Info</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
              <p><strong>Request ID:</strong> {task.requestId}</p>
              <p><strong>Address:</strong> {task.request.pickupAddress}</p>
              <p><strong>Location:</strong> {task.request.pickupLat}, {task.request.pickupLng}</p>
              <p><strong>Priority:</strong> <span style={{ textTransform: 'capitalize' }}>{task.request.priority}</span></p>
              <p><strong>Quantity:</strong> {task.request.quantityKg} kg</p>
              <p><strong>Waste Type:</strong> {task.request.wasteTypeName}</p>
              <p><strong>Preferred Date:</strong> {new Date(task.request.preferredDate).toLocaleDateString()}</p>
              <p><strong>Customer:</strong> {task.request.userName}</p>
              <p><strong>Phone:</strong> {task.request.userPhone}</p>
            </div>
          </div>
        )}
      </div>

      {/* Incidents Section */}
      <div style={{ backgroundColor: 'rgba(0,0,0,0.02)', padding: '20px', borderRadius: '12px', marginTop: '24px', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h4 style={{ margin: 0, fontSize: '15px', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>🚨 Reported Incidents</span>
            <span style={{ fontSize: '12px', background: '#e2e8f0', color: '#475569', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>{incidents.length}</span>
          </h4>
          {task.status !== 'completed' && task.status !== 'cancelled' && (
            <button 
              onClick={() => setShowReportModal(true)} 
              style={{ 
                background: 'linear-gradient(135deg, #ef4444, #b91c1c)', 
                color: 'white', 
                border: 'none', 
                padding: '8px 14px', 
                borderRadius: '8px', 
                cursor: 'pointer', 
                fontWeight: 600,
                fontSize: '12px',
                boxShadow: '0 2px 4px rgba(239, 68, 68, 0.2)'
              }}
            >
              + Report Incident
            </button>
          )}
        </div>
        
        {incidents.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: '13px', margin: 0, padding: '10px 0' }}>No incidents reported for this task.</p>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {incidents.map((inc) => (
              <div key={inc.id} style={{ 
                backgroundColor: 'white', 
                border: '1px solid #e2e8f0', 
                borderRadius: '8px', 
                padding: '14px 16px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                  <strong style={{ fontSize: '14px', color: '#1e293b' }}>
                    Incident #{inc.id} — <span style={{ textTransform: 'capitalize' }}>{inc.type.replace(/_/g, ' ')}</span>
                  </strong>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span style={{ 
                      fontSize: '10px', 
                      fontWeight: 700, 
                      padding: '2px 8px', 
                      borderRadius: '12px', 
                      backgroundColor: inc.severity === 'high' ? '#fee2e2' : inc.severity === 'medium' ? '#fff7ed' : '#f0fdf4',
                      color: inc.severity === 'high' ? '#b91c1c' : inc.severity === 'medium' ? '#c2410c' : '#166534',
                      textTransform: 'uppercase'
                    }}>
                      {inc.severity}
                    </span>
                    <span style={{ 
                      fontSize: '10px', 
                      fontWeight: 700, 
                      padding: '2px 8px', 
                      borderRadius: '12px', 
                      backgroundColor: inc.isResolved ? '#d1fae5' : '#fee2e2',
                      color: inc.isResolved ? '#065f46' : '#991b1b',
                      textTransform: 'uppercase'
                    }}>
                      {inc.isResolved ? 'Resolved' : 'Open'}
                    </span>
                  </div>
                </div>
                <p style={{ fontSize: '13px', color: '#374151', margin: '0 0 10px 0', lineHeight: 1.4 }}>{inc.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748b', borderTop: '1px solid #f1f5f9', paddingTop: '8px' }}>
                  <span>Reported by: <strong>{inc.reportedByName || `User #${inc.reportedBy}`}</strong></span>
                  <span>Date: {new Date(inc.createdAt).toLocaleString()}</span>
                </div>
                {inc.photoUrl && (
                  <div style={{ marginTop: '10px' }}>
                    <a href={inc.photoUrl} target="_blank" rel="noreferrer" style={{ fontSize: '12px', color: '#4f46e5', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      🖼️ View Attached Image
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showReportModal && (
        <ReportIncidentModal
          taskId={parseInt(id)}
          onClose={() => setShowReportModal(false)}
          onSuccess={fetchTaskAndIncidents}
        />
      )}
    </div>
  );
}
