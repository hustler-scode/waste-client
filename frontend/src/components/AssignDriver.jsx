import { useState, useEffect } from "react";
import { getTrucks, assignDriver, unassignDriver } from "../api/truck";
import { getAllUsers } from "../api/user";
import toast from "../utils/toast";

export default function AssignDriver() {
  const [trucks, setTrucks] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedTruckId, setSelectedTruckId] = useState("");
  const [selectedDriverId, setSelectedDriverId] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const truckRes = await getTrucks({ page: 1, pageSize: 100 });
      setTrucks(truckRes.items || []);
      
      const userRes = await getAllUsers();
      // Optionally filter users to only those who are drivers, but we list all for now
      setDrivers(userRes || []);
    } catch (err) {
      console.error("Failed to fetch data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAssign = async () => {
    if (!selectedTruckId || !selectedDriverId) {
      toast.success("Please select both a truck and a driver.");
      return;
    }
    try {
      await assignDriver(selectedTruckId, selectedDriverId);
      toast.success("Driver assigned successfully!");
      setSelectedTruckId("");
      setSelectedDriverId("");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to assign driver.");
    }
  };

  const handleUnassign = async (truckId) => {
    if (window.confirm("Are you sure you want to unassign the driver from this truck?")) {
      try {
        await unassignDriver(truckId);
        toast.success("Driver unassigned successfully!");
        fetchData();
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to unassign driver.");
      }
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="roles-table-card" style={{ padding: '20px' }}>
      <h3>Assign/Unassign Driver</h3>
      
      <div style={{ padding: '15px', backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: '8px', marginBottom: '20px', marginTop: '20px' }}>
        <h4>Assign Driver to Truck</h4>
        <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap', marginTop: '10px' }}>
          <div>
            <label style={{ fontSize: '12px', display: 'block', marginBottom: '5px' }}>Select Truck</label>
            <select value={selectedTruckId} onChange={e => setSelectedTruckId(e.target.value)} style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', minWidth: '200px' }}>
              <option value="">-- Choose Truck --</option>
              {trucks.map(t => (
                <option key={t.id} value={t.id}>{t.plateNumber} (Capacity: {t.capacityKg}kg)</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '12px', display: 'block', marginBottom: '5px' }}>Select Driver</label>
            <select value={selectedDriverId} onChange={e => setSelectedDriverId(e.target.value)} style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', minWidth: '200px' }}>
              <option value="">-- Choose Driver --</option>
              {drivers.map(d => (
                <option key={d.id} value={d.id}>{d.fullName || d.username} ({d.email})</option>
              ))}
            </select>
          </div>
          <button onClick={handleAssign} style={{ height: '37px', padding: '0 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Assign Driver
          </button>
        </div>
      </div>

      <h4>Current Assignments</h4>
      <table className="user-table" style={{ marginTop: '10px' }}>
        <thead>
          <tr>
            <th>Truck Plate</th>
            <th>Model</th>
            <th>Assigned Driver</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {trucks.map(t => (
            <tr key={t.id}>
              <td><strong>{t.plateNumber}</strong></td>
              <td>{t.model || 'N/A'}</td>
              <td>{t.assignedDriverName || <span style={{ color: '#9ca3af' }}>Unassigned</span>}</td>
              <td>
                {t.assignedDriverId ? (
                  <button onClick={() => handleUnassign(t.id)} style={{ padding: '5px 10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Unassign
                  </button>
                ) : (
                  <span style={{ fontSize: '12px', color: '#9ca3af' }}>No action</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
