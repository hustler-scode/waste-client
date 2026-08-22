import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getTruckById } from "../api/truck";
import toast from "../utils/toast";

export default function TruckDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [truck, setTruck] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTruck = async () => {
      try {
        const data = await getTruckById(id);
        setTruck(data);
      } catch (err) {
        toast.error("Failed to load truck details.");
      } finally {
        setLoading(false);
      }
    };
    fetchTruck();
  }, [id]);

  if (loading) return <p>Loading truck details...</p>;
  if (!truck) return <p>Truck not found.</p>;

  return (
    <div className="roles-table-card" style={{ padding: '20px' }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: '20px', padding: '8px 12px', backgroundColor: '#6b7280', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
        &larr; Back
      </button>
      <h2>Truck Details: {truck.plateNumber}</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
        <div style={{ backgroundColor: 'rgba(0,0,0,0.02)', padding: '15px', borderRadius: '8px' }}>
          <h4>General Info</h4>
          <p><strong>ID:</strong> {truck.id}</p>
          <p><strong>Plate Number:</strong> {truck.plateNumber}</p>
          <p><strong>Model:</strong> {truck.model || 'N/A'}</p>
          <p><strong>Capacity:</strong> {truck.capacityKg} kg</p>
          <p><strong>Created At:</strong> {new Date(truck.createdAt).toLocaleDateString()}</p>
        </div>
        
        <div style={{ backgroundColor: 'rgba(0,0,0,0.02)', padding: '15px', borderRadius: '8px' }}>
          <h4>Status & Maintenance</h4>
          <p><strong>Status:</strong> <span style={{ textTransform: 'capitalize' }}>{truck.status.replace('_', ' ')}</span></p>
          <p><strong>Maintenance:</strong> <span style={{ textTransform: 'capitalize' }}>{truck.maintenanceStatus.replace('_', ' ')}</span></p>
          <p><strong>Last Service Date:</strong> {truck.lastServiceDate ? new Date(truck.lastServiceDate).toLocaleDateString() : 'N/A'}</p>
          <p><strong>Next Maintenance:</strong> {truck.nextMaintenance ? new Date(truck.nextMaintenance).toLocaleDateString() : 'N/A'}</p>
        </div>
        
        <div style={{ backgroundColor: 'rgba(0,0,0,0.02)', padding: '15px', borderRadius: '8px' }}>
          <h4>Assignment & Tasks</h4>
          <p><strong>Active:</strong> {truck.isActive ? "Yes" : "No"}</p>
          <p><strong>Assigned Driver:</strong> {truck.assignedDriverName || "Unassigned"}</p>
          <p><strong>Active Tasks Count:</strong> {truck.activeTasksCount}</p>
        </div>
        
        <div style={{ backgroundColor: 'rgba(0,0,0,0.02)', padding: '15px', borderRadius: '8px' }}>
          <h4>GPS & Fuel</h4>
          <p><strong>Current Lat:</strong> {truck.currentLat || 'N/A'}</p>
          <p><strong>Current Lng:</strong> {truck.currentLng || 'N/A'}</p>
          <p><strong>Last GPS Update:</strong> {truck.lastGpsUpdate ? new Date(truck.lastGpsUpdate).toLocaleString() : 'N/A'}</p>
          <p><strong>Fuel Log (Liters):</strong> {truck.fuelLogLiters || '0'}</p>
        </div>
      </div>
    </div>
  );
}
