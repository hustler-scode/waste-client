import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getPickupRequests, approvePickupRequest, rejectPickupRequest } from "../api/pickup";
import FeedbackFormModal from "./FeedbackFormModal";
import toast from "../utils/toast";

export default function PickupList() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackModal, setFeedbackModal] = useState(null); // { requestId, pickupAddress }
  
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 10,
    status: "",
    priority: "",
    searchText: ""
  });
  
  const [totalCount, setTotalCount] = useState(0);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const result = await getPickupRequests(filters);
      // The API returns PagedResultDto with Items, TotalCount, etc.
      if (result && result.items) {
        setRequests(result.items);
        setTotalCount(result.totalCount);
      } else {
        // Fallback if the API returns an array directly
        setRequests(Array.isArray(result) ? result : []);
        setTotalCount(Array.isArray(result) ? result.length : 0);
      }
    } catch (err) {
      console.error("Failed to fetch pickup requests", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [filters]);

  const handleApprove = async (id) => {
    if (window.confirm("Are you sure you want to approve this request?")) {
      try {
        await approvePickupRequest(id);
        toast.success("Request approved.");
        fetchRequests(); // Refresh data
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to approve request.");
      }
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt("Enter rejection reason:");
    if (reason !== null) {
      try {
        await rejectPickupRequest(id, reason);
        toast.error("Request rejected.");
        fetchRequests(); // Refresh data
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to reject request.");
      }
    }
  };

  const totalPages = Math.ceil(totalCount / filters.pageSize);

  return (
    <div className="roles-table-card" style={{ padding: '20px', overflowX: 'auto' }}>
      <h3>Pickup Requests</h3>
      
      {/* Filters Section */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '24px',
        flexWrap: 'wrap',
        padding: '16px 18px',
        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
        borderRadius: '14px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
      }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <span style={{
            position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
            fontSize: '15px', pointerEvents: 'none', color: '#94a3b8'
          }}>🔍</span>
          <input
            type="text"
            placeholder="Search by name, email, etc."
            value={filters.searchText}
            onChange={e => setFilters({ ...filters, searchText: e.target.value, page: 1 })}
            style={{
              width: '100%',
              padding: '9px 12px 9px 36px',
              borderRadius: '9px',
              border: '1.5px solid #cbd5e1',
              fontSize: '13.5px',
              outline: 'none',
              background: '#ffffff',
              color: '#334155',
              boxSizing: 'border-box',
              transition: 'border-color 0.2s, box-shadow 0.2s',
              fontFamily: 'inherit'
            }}
            onFocus={e => { e.target.style.borderColor = '#10b981'; e.target.style.boxShadow = '0 0 0 3px rgba(16,185,129,0.12)'; }}
            onBlur={e => { e.target.style.borderColor = '#cbd5e1'; e.target.style.boxShadow = 'none'; }}
          />
        </div>
        <select
          value={filters.status}
          onChange={e => setFilters({ ...filters, status: e.target.value, page: 1 })}
          style={{
            minWidth: '150px',
            padding: '9px 14px',
            borderRadius: '9px',
            border: '1.5px solid #cbd5e1',
            fontSize: '13.5px',
            outline: 'none',
            background: '#ffffff',
            color: '#334155',
            cursor: 'pointer',
            fontFamily: 'inherit',
            appearance: 'auto'
          }}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="collected">Collected</option>
        </select>
        <select
          value={filters.priority}
          onChange={e => setFilters({ ...filters, priority: e.target.value, page: 1 })}
          style={{
            minWidth: '150px',
            padding: '9px 14px',
            borderRadius: '9px',
            border: '1.5px solid #cbd5e1',
            fontSize: '13.5px',
            outline: 'none',
            background: '#ffffff',
            color: '#334155',
            cursor: 'pointer',
            fontFamily: 'inherit',
            appearance: 'auto'
          }}
        >
          <option value="">All Priorities</option>
          <option value="normal">Normal</option>
          <option value="urgent">Urgent</option>
          <option value="emergency">Emergency</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <p>Loading requests...</p>
      ) : requests.length === 0 ? (
        <p>No pickup requests found.</p>
      ) : (
        <table className="user-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>User</th>
              <th>Waste Type</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(r => (
              <tr key={r.id}>
                <td>{`${r.userId || ''}${r.id}${r.userName || ''}`}</td>
                <td>{r.userName}</td>
                <td>{r.wasteTypeName}</td>
                <td>
                  <span style={{ 
                    color: r.status === 'approved' ? 'green' : 
                           r.status === 'rejected' ? 'red' : 
                           r.status === 'pending' ? 'orange' : 'black',
                    fontWeight: 'bold',
                    textTransform: 'capitalize'
                  }}>
                    {r.status}
                  </span>
                </td>
                <td style={{ textTransform: 'capitalize' }}>{r.priority}</td>
                <td>{new Date(r.preferredDate).toLocaleDateString()}</td>
                <td style={{ display: 'flex', gap: '5px' }}>
                  <button 
                    onClick={() => navigate(`/dashboard/pickup/${r.id}`)}
                    style={{ padding: '5px', cursor: 'pointer' }}
                    title="View Details"
                  >
                    👁
                  </button>
                  {r.status === 'collected' && (
                    <button
                      onClick={() => setFeedbackModal({ requestId: r.id, pickupAddress: r.pickupAddress || `Request #${r.id}` })}
                      style={{ padding: '5px 8px', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                      title="Rate this pickup"
                    >
                      ⭐ Rate
                    </button>
                  )}
                  {r.status === 'pending' && (
                    <>
                      <button 
                        onClick={() => handleApprove(r.id)}
                        style={{ padding: '5px', backgroundColor: '#22c55e', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                        title="Approve"
                      >
                        ✅
                      </button>
                      <button 
                        onClick={() => handleReject(r.id)}
                        style={{ padding: '5px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                        title="Reject"
                      >
                        ❌
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
          <button 
            disabled={filters.page <= 1}
            onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
          >
            Previous
          </button>
          <span>Page {filters.page} of {totalPages}</span>
          <button 
            disabled={filters.page >= totalPages}
            onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
          >
            Next
          </button>
        </div>
      )}

      {feedbackModal && (
        <FeedbackFormModal
          requestId={feedbackModal.requestId}
          pickupAddress={feedbackModal.pickupAddress}
          onClose={() => setFeedbackModal(null)}
          onSuccess={() => toast.success('Thank you for your feedback!')}
        />
      )}
    </div>
  );
}
