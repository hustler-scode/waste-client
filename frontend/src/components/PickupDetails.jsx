import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPickupRequestById, approvePickupRequest, rejectPickupRequest } from "../api/pickup";
import AssignTaskModal from "./AssignTaskModal";
import "../styles/Profile.css";
import toast from "../utils/toast";

export default function PickupDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAssignModal, setShowAssignModal] = useState(false);

  const fetchRequest = async () => {
    try {
      const data = await getPickupRequestById(id);
      setRequest(data);
    } catch (err) {
      console.error("Failed to load request details", err);
      toast.error("Failed to load request details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequest();
  }, [id]);

  const handleApprove = async () => {
    if (window.confirm("Are you sure you want to approve this request?")) {
      try {
        await approvePickupRequest(id);
        toast.success("Request approved.");
        fetchRequest();
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to approve request.");
      }
    }
  };

  const handleReject = async () => {
    const reason = window.prompt("Enter rejection reason:");
    if (reason !== null) {
      try {
        await rejectPickupRequest(id, reason);
        toast.error("Request rejected.");
        fetchRequest();
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to reject request.");
      }
    }
  };

  if (loading) return <div className="profile-wrapper" style={{ padding: '20px' }}>Loading details...</div>;
  if (!request) return <div className="profile-wrapper" style={{ padding: '20px' }}>Request not found.</div>;

  const statusColor = request.status === 'approved' ? '#22c55e'
    : request.status === 'rejected' ? '#ef4444'
    : request.status === 'collected' ? '#3b82f6'
    : '#f59e0b';

  return (
    <div className="profile-wrapper">
      {/* Header */}
      <div className="profile-header-title">
        <button className="btn-secondary" onClick={() => navigate("/dashboard/pickup/list")} style={{ marginBottom: '12px' }}>
          ← Back to List
        </button>
        <h2>Pickup Request Details</h2>
        <p>Viewing full details for request #{request.id}</p>
      </div>

      {/* Main grid — same 2-column layout as PersonalInfo */}
      <div className="profile-grid">
        {/* LEFT COLUMN */}
        <div className="profile-left-col">

          {/* Request Info Card */}
          <div className="profile-card animate-card">
            <div className="profile-card-header">
              <span className="icon">🗂️</span>
              <h3>Request Information</h3>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Status</label>
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: `1.5px solid ${statusColor}`,
                  background: `${statusColor}18`,
                  color: statusColor,
                  fontWeight: 700,
                  fontSize: '13.5px',
                  textTransform: 'capitalize'
                }}>
                  {request.status}
                </div>
              </div>
              <div className="form-group">
                <label>Priority</label>
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  fontSize: '13.5px',
                  textTransform: 'capitalize',
                  color: '#334155'
                }}>
                  {request.priority}
                </div>
              </div>
              <div className="form-group">
                <label>Waste Type</label>
                <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '13.5px', color: '#334155' }}>
                  {request.wasteTypeName}
                </div>
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '13.5px', color: '#334155' }}>
                  {request.quantityKg} kg
                </div>
              </div>
              <div className="form-group">
                <label>Preferred Date</label>
                <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '13.5px', color: '#334155' }}>
                  {new Date(request.preferredDate).toLocaleDateString()}
                </div>
              </div>
              <div className="form-group">
                <label>Preferred Time</label>
                <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '13.5px', color: '#334155', textTransform: 'capitalize' }}>
                  {request.preferredTimeSlot}
                </div>
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Created At</label>
                <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '13.5px', color: '#334155' }}>
                  {new Date(request.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          {/* Location & Notes Card */}
          <div className="profile-card animate-card">
            <div className="profile-card-header">
              <span className="icon">📍</span>
              <h3>Location & Notes</h3>
            </div>
            <div className="form-group">
              <label>Pickup Address</label>
              <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '13.5px', color: '#334155' }}>
                {request.pickupAddress}
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Latitude</label>
                <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '13.5px', color: '#334155' }}>
                  {request.pickupLat}
                </div>
              </div>
              <div className="form-group">
                <label>Longitude</label>
                <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '13.5px', color: '#334155' }}>
                  {request.pickupLng}
                </div>
              </div>
            </div>
            <div className="form-group">
              <label>Notes</label>
              <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '13.5px', color: request.notes ? '#334155' : '#94a3b8', minHeight: '60px' }}>
                {request.notes || "No notes provided."}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="profile-right-col">

          {/* User Info Card */}
          <div className="profile-card animate-card">
            <div className="profile-card-header">
              <span className="icon">👤</span>
              <h3>User Information</h3>
            </div>
            <div className="form-group">
              <label>Full Name</label>
              <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '13.5px', color: '#334155' }}>
                {request.userName}
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '13.5px', color: '#334155' }}>
                {request.userEmail}
              </div>
            </div>
            <div className="form-group">
              <label>Phone</label>
              <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '13.5px', color: '#334155' }}>
                {request.userPhone}
              </div>
            </div>
          </div>

          {/* Photo Card */}
          {request.photoUrl && (
            <div className="profile-card animate-card">
              <div className="profile-card-header">
                <span className="icon">📷</span>
                <h3>Waste Photo</h3>
              </div>
              <img src={request.photoUrl} alt="Waste" style={{ width: '100%', maxHeight: '280px', objectFit: 'cover', borderRadius: '10px' }} />
            </div>
          )}

          {/* Handling Info Card */}
          {(request.rejectionReason || request.approvedByUserName) && (
            <div className="profile-card animate-card">
              <div className="profile-card-header">
                <span className="icon">📋</span>
                <h3>Handling Details</h3>
              </div>
              {request.approvedByUserName && (
                <div className="form-group">
                  <label>Handled By</label>
                  <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #bbf7d0', background: '#f0fdf4', fontSize: '13.5px', color: '#166534' }}>
                    {request.approvedByUserName}
                  </div>
                </div>
              )}
              {request.rejectionReason && (
                <div className="form-group">
                  <label>Rejection Reason</label>
                  <div style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #fecaca', background: '#fef2f2', fontSize: '13.5px', color: '#991b1b' }}>
                    {request.rejectionReason}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Actions Card */}
          {(request.status === 'pending' || request.status === 'approved') && (
            <div className="profile-card animate-card">
              <div className="profile-card-header">
                <span className="icon">⚡</span>
                <h3>Actions</h3>
              </div>
              {request.status === 'pending' && (
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={handleApprove} className="btn-primary" style={{ flex: 1 }}>
                    ✅ Approve Request
                  </button>
                  <button onClick={handleReject} style={{ flex: 1, padding: '12px 24px', background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}>
                    ❌ Reject Request
                  </button>
                </div>
              )}
              {request.status === 'approved' && (
                <button onClick={() => setShowAssignModal(true)} style={{ width: '100%', padding: '12px 24px', background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}>
                  🚚 Assign to Driver
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {showAssignModal && (
        <AssignTaskModal
          requestId={id}
          onClose={() => setShowAssignModal(false)}
          onSuccess={() => {
            setShowAssignModal(false);
            fetchRequest();
          }}
        />
      )}
    </div>
  );
}
