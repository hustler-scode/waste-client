import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllTasks, startTask, completeTask, skipTask, reportTaskIssue } from "../api/task";
import toast from "../utils/toast";

export default function AllTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 10,
    status: ""
  });
  
  const [totalCount, setTotalCount] = useState(0);

  // Modal states
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [skipModalOpen, setSkipModalOpen] = useState(false);
  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  // Form states
  const [completeForm, setCompleteForm] = useState({ actualDistanceKm: "", fuelUsedLiters: "", photoUrl: "" });
  const [skipReason, setSkipReason] = useState("");
  const [issueText, setIssueText] = useState("");

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const result = await getAllTasks(filters);
      if (result && result.items) {
        setTasks(result.items);
        setTotalCount(result.totalCount);
      } else {
        setTasks(Array.isArray(result) ? result : []);
        setTotalCount(Array.isArray(result) ? result.length : 0);
      }
    } catch (err) {
      console.error("Failed to fetch tasks", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [filters]);

  const handleStartTask = async (id) => {
    try {
      await startTask(id);
      toast.success("Task started successfully!");
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data || "Failed to start task.");
    }
  };

  const handleCompleteTask = async (e) => {
    e.preventDefault();
    try {
      await completeTask(selectedTaskId, {
        status: "collected",
        actualDistanceKm: completeForm.actualDistanceKm ? parseFloat(completeForm.actualDistanceKm) : null,
        fuelUsedLiters: completeForm.fuelUsedLiters ? parseFloat(completeForm.fuelUsedLiters) : null,
        photoUrl: completeForm.photoUrl
      });
      toast.success("Task completed successfully!");
      setCompleteModalOpen(false);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data || "Failed to complete task.");
    }
  };

  const handleSkipTask = async (e) => {
    e.preventDefault();
    try {
      await skipTask(selectedTaskId, skipReason);
      toast.success("Task skipped successfully!");
      setSkipModalOpen(false);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data || "Failed to skip task.");
    }
  };

  const handleReportIssue = async (e) => {
    e.preventDefault();
    try {
      await reportTaskIssue(selectedTaskId, issueText);
      toast.success("Issue reported successfully!");
      setIssueModalOpen(false);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data || "Failed to report issue.");
    }
  };

  const openModal = (type, id) => {
    setSelectedTaskId(id);
    if (type === 'complete') {
      setCompleteForm({ actualDistanceKm: "", fuelUsedLiters: "", photoUrl: "" });
      setCompleteModalOpen(true);
    } else if (type === 'skip') {
      setSkipReason("");
      setSkipModalOpen(true);
    } else if (type === 'issue') {
      setIssueText("");
      setIssueModalOpen(true);
    }
  };

  const totalPages = Math.ceil(totalCount / filters.pageSize);

  return (
    <div className="roles-table-card" style={{ padding: '20px', overflowX: 'auto' }}>
      <h3>All Task Assignments</h3>
      
      <div style={{ marginBottom: '20px' }}>
        <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value, page: 1 })} style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="started">Started</option>
          <option value="en_route">En Route</option>
          <option value="collected">Collected</option>
          <option value="failed">Failed</option>
          <option value="skipped">Skipped</option>
        </select>
      </div>

      {loading ? <p>Loading tasks...</p> : tasks.length === 0 ? <p>No tasks found.</p> : (
        <table className="user-table">
          <thead>
            <tr>
              <th>Task ID</th>
              <th>Request ID</th>
              <th>Driver</th>
              <th>Truck Plate</th>
              <th>Status</th>
              <th>Assigned At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(t => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>{t.requestId}</td>
                <td>{t.driverName}</td>
                <td>{t.truckPlate}</td>
                <td style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>{t.status.replace('_', ' ')}</td>
                <td>{new Date(t.assignedAt).toLocaleString()}</td>
                <td>
                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                    <button onClick={() => navigate(`/dashboard/fleet/tasks/${t.id}`)} style={{ padding: '5px 10px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                      View
                    </button>
                    
                    {t.status === 'pending' && (
                      <button onClick={() => handleStartTask(t.id)} style={{ padding: '5px 10px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        Start Task
                      </button>
                    )}

                    {(t.status === 'started' || t.status === 'en_route') && (
                      <>
                        <button onClick={() => openModal('complete', t.id)} style={{ padding: '5px 10px', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                          Complete
                        </button>
                        <button onClick={() => openModal('skip', t.id)} style={{ padding: '5px 10px', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                          Skip
                        </button>
                        <button onClick={() => openModal('issue', t.id)} style={{ padding: '5px 10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                          Report Issue
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
          <button disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>Previous</button>
          <span>Page {filters.page} of {totalPages}</span>
          <button disabled={filters.page >= totalPages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next</button>
        </div>
      )}

      {/* Complete Task Modal */}
      {completeModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', minWidth: '300px' }}>
            <h3>Complete Task</h3>
            <form onSubmit={handleCompleteTask}>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '12px' }}>Actual Distance (km)</label>
                <input type="number" step="0.1" value={completeForm.actualDistanceKm} onChange={e => setCompleteForm({...completeForm, actualDistanceKm: e.target.value})} style={{ width: '100%' }} />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '12px' }}>Fuel Used (Liters)</label>
                <input type="number" step="0.1" value={completeForm.fuelUsedLiters} onChange={e => setCompleteForm({...completeForm, fuelUsedLiters: e.target.value})} style={{ width: '100%' }} />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '12px' }}>Photo URL (Optional)</label>
                <input type="text" value={completeForm.photoUrl} onChange={e => setCompleteForm({...completeForm, photoUrl: e.target.value})} style={{ width: '100%' }} />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setCompleteModalOpen(false)} style={{ padding: '8px 12px', backgroundColor: '#9ca3af', border: 'none', borderRadius: '4px' }}>Cancel</button>
                <button type="submit" style={{ padding: '8px 12px', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '4px' }}>Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Skip Task Modal */}
      {skipModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', minWidth: '300px' }}>
            <h3>Skip Task</h3>
            <form onSubmit={handleSkipTask}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '12px' }}>Reason for Skipping</label>
                <textarea required value={skipReason} onChange={e => setSkipReason(e.target.value)} style={{ width: '100%', minHeight: '80px', padding: '8px' }}></textarea>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setSkipModalOpen(false)} style={{ padding: '8px 12px', backgroundColor: '#9ca3af', border: 'none', borderRadius: '4px' }}>Cancel</button>
                <button type="submit" style={{ padding: '8px 12px', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '4px' }}>Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Issue Modal */}
      {issueModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', minWidth: '300px' }}>
            <h3>Report Issue</h3>
            <form onSubmit={handleReportIssue}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '12px' }}>Issue Description</label>
                <textarea required value={issueText} onChange={e => setIssueText(e.target.value)} style={{ width: '100%', minHeight: '80px', padding: '8px' }}></textarea>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIssueModalOpen(false)} style={{ padding: '8px 12px', backgroundColor: '#9ca3af', border: 'none', borderRadius: '4px' }}>Cancel</button>
                <button type="submit" style={{ padding: '8px 12px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px' }}>Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
