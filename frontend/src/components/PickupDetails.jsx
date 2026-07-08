import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPickupRequestById, approvePickupRequest, rejectPickupRequest } from "../api/pickup";
import AssignTaskModal from "./AssignTaskModal";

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
      alert("Failed to load request details.");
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
        alert("Request approved.");
        fetchRequest();
      } catch (err) {
        alert(err.response?.data?.message || "Failed to approve request.");
      }
    }
  };

  const handleReject = async () => {
    const reason = window.prompt("Enter rejection reason:");
    if (reason !== null) {
      try {
        await rejectPickupRequest(id, reason);
        alert("Request rejected.");
        fetchRequest();
      } catch (err) {
        alert(err.response?.data?.message || "Failed to reject request.");
      }
    }
  };

  if (loading) return <div className="glass-card">Loading details...</div>;
  if (!request) return <div className="glass-card">Request not found.</div>;

  return (
    <div className="glass-card">
      <button onClick={() => navigate("/dashboard/pickup/list")} style={{ marginBottom: '15px' }}>
        ← Back to List
      </button>

      <h3>Pickup Request Details #{request.id}</h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '20px' }}>
        <div>
          <p><strong>Status:</strong> <span style={{ textTransform: 'capitalize', color: request.status === 'approved' ? 'green' : request.status === 'rejected' ? 'red' : 'orange' }}>{request.status}</span></p>
          <p><strong>Priority:</strong> <span style={{ textTransform: 'capitalize' }}>{request.priority}</span></p>
          <p><strong>Created At:</strong> {new Date(request.createdAt).toLocaleString()}</p>
          <p><strong>Waste Type:</strong> {request.wasteTypeName}</p>
          <p><strong>Quantity:</strong> {request.quantityKg} kg</p>
        </div>
        <div>
          <p><strong>User Name:</strong> {request.userName}</p>
          <p><strong>User Email:</strong> {request.userEmail}</p>
          <p><strong>User Phone:</strong> {request.userPhone}</p>
          <p><strong>Pref. Date:</strong> {new Date(request.preferredDate).toLocaleDateString()}</p>
          <p><strong>Pref. Time:</strong> <span style={{ textTransform: 'capitalize' }}>{request.preferredTimeSlot}</span></p>
        </div>
      </div>

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: '8px' }}>
        <p><strong>Address:</strong> {request.pickupAddress}</p>
        <p><strong>Coordinates:</strong> {request.pickupLat}, {request.pickupLng}</p>
        <p><strong>Notes:</strong> {request.notes || "N/A"}</p>
        {request.photoUrl && (
          <div style={{ marginTop: '10px' }}>
            <p><strong>Photo:</strong></p>
            <img src={request.photoUrl} alt="Waste" style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '8px' }} />
          </div>
        )}
        {request.rejectionReason && (
          <p style={{ marginTop: '10px', color: 'red' }}><strong>Rejection Reason:</strong> {request.rejectionReason}</p>
        )}
        {request.approvedByUserName && (
          <p style={{ marginTop: '10px', color: 'green' }}><strong>Handled By:</strong> {request.approvedByUserName}</p>
        )}
      </div>

      {request.status === 'pending' && (
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button onClick={handleApprove} style={{ backgroundColor: '#22c55e', color: 'white', flex: 1 }}>
            ✅ Approve Request
          </button>
          <button onClick={handleReject} style={{ backgroundColor: '#ef4444', color: 'white', flex: 1 }}>
            ❌ Reject Request
          </button>
        </div>
      )}

      {request.status === 'approved' && (
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button onClick={() => setShowAssignModal(true)} style={{ backgroundColor: '#3b82f6', color: 'white', flex: 1 }}>
            🚚 Assign to Driver
          </button>
        </div>
      )}

      {showAssignModal && (
        <AssignTaskModal 
          requestId={id} 
          onClose={() => setShowAssignModal(false)}
          onSuccess={() => {
            setShowAssignModal(false);
            fetchRequest(); // Refresh to see the new status ('assigned')
          }}
        />
      )}
    </div>
  );
}
