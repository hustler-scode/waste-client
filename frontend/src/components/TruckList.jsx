import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getTrucks, createTruck, deleteTruck, updateTruck } from "../api/truck";
import toast from "../utils/toast";

export default function TruckList() {
  const [trucks, setTrucks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    plateNumber: "",
    model: "",
    capacityKg: "",
    lastServiceDate: "",
    nextMaintenance: ""
  });
  
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateForm, setUpdateForm] = useState({
    id: null,
    plateNumber: "",
    model: "",
    capacityKg: "",
    status: "",
    maintenanceStatus: "",
    lastServiceDate: "",
    nextMaintenance: ""
  });
  const navigate = useNavigate();
  
  const [filters, setFilters] = useState({
    page: 1,
    pageSize: 10,
    status: "",
    maintenanceStatus: "",
    searchText: ""
  });
  const [totalCount, setTotalCount] = useState(0);

  const fetchTrucks = async () => {
    setLoading(true);
    try {
      const result = await getTrucks(filters);
      if (result && result.items) {
        setTrucks(result.items);
        setTotalCount(result.totalCount);
      } else {
        setTrucks(Array.isArray(result) ? result : []);
        setTotalCount(Array.isArray(result) ? result.length : 0);
      }
    } catch (err) {
      console.error("Failed to fetch trucks", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrucks();
  }, [filters]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createTruck({
        ...form,
        capacityKg: parseFloat(form.capacityKg),
        lastServiceDate: form.lastServiceDate ? new Date(form.lastServiceDate).toISOString() : null,
        nextMaintenance: form.nextMaintenance ? new Date(form.nextMaintenance).toISOString() : null
      });
      toast.success("Truck created successfully!");
      setShowModal(false);
      setForm({ plateNumber: "", model: "", capacityKg: "", lastServiceDate: "", nextMaintenance: "" });
      fetchTrucks();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create truck.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this truck?")) {
      try {
        await deleteTruck(id);
        toast.success("Truck deleted.");
        fetchTrucks();
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to delete truck.");
      }
    }
  };

  const handleUpdateClick = (truck) => {
    setUpdateForm({
      id: truck.id,
      plateNumber: truck.plateNumber || "",
      model: truck.model || "",
      capacityKg: truck.capacityKg || "",
      status: truck.status,
      maintenanceStatus: truck.maintenanceStatus,
      lastServiceDate: truck.lastServiceDate ? truck.lastServiceDate.split('T')[0] : "",
      nextMaintenance: truck.nextMaintenance ? truck.nextMaintenance.split('T')[0] : ""
    });
    setShowUpdateModal(true);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateTruck(updateForm.id, {
        plateNumber: updateForm.plateNumber,
        model: updateForm.model,
        capacityKg: parseFloat(updateForm.capacityKg),
        status: updateForm.status,
        maintenanceStatus: updateForm.maintenanceStatus,
        lastServiceDate: updateForm.lastServiceDate ? new Date(updateForm.lastServiceDate).toISOString() : null,
        nextMaintenance: updateForm.nextMaintenance ? new Date(updateForm.nextMaintenance).toISOString() : null
      });
      toast.success("Truck updated successfully!");
      setShowUpdateModal(false);
      fetchTrucks();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update truck.");
    }
  };

  const totalPages = Math.ceil(totalCount / filters.pageSize);

  return (
    <div className="roles-table-card" style={{ padding: '20px', overflowX: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>Truck Management</h3>
        <button onClick={() => setShowModal(true)}>+ Add Truck</button>
      </div>

      {showModal && (
        <div style={{ padding: '15px', backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: '8px', marginBottom: '20px', marginTop: '10px' }}>
          <h4>Add New Truck</h4>
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div>
              <label style={{ fontSize: '12px' }}>Plate Number</label>
              <input type="text" required value={form.plateNumber} onChange={e => setForm({ ...form, plateNumber: e.target.value })} style={{ marginBottom: 0 }} />
            </div>
            <div>
              <label style={{ fontSize: '12px' }}>Model</label>
              <input type="text" required value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} style={{ marginBottom: 0 }} />
            </div>
            <div>
              <label style={{ fontSize: '12px' }}>Capacity (kg)</label>
              <input type="number" required value={form.capacityKg} onChange={e => setForm({ ...form, capacityKg: e.target.value })} style={{ marginBottom: 0 }} />
            </div>
            <div>
              <label style={{ fontSize: '12px' }}>Last Service Date</label>
              <input type="date" value={form.lastServiceDate} onChange={e => setForm({ ...form, lastServiceDate: e.target.value })} style={{ marginBottom: 0 }} />
            </div>
            <div>
              <label style={{ fontSize: '12px' }}>Next Maintenance</label>
              <input type="date" value={form.nextMaintenance} onChange={e => setForm({ ...form, nextMaintenance: e.target.value })} style={{ marginBottom: 0 }} />
            </div>
            <button type="submit" style={{ height: '40px' }}>Save</button>
            <button type="button" onClick={() => setShowModal(false)} style={{ height: '40px', backgroundColor: '#9ca3af' }}>Cancel</button>
          </form>
        </div>
      )}

      {showUpdateModal && (
        <div style={{ padding: '15px', backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: '8px', marginBottom: '20px', marginTop: '10px' }}>
          <h4>Update Truck Details</h4>
          <form onSubmit={handleUpdateSubmit} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div>
              <label style={{ fontSize: '12px' }}>Plate Number</label>
              <input type="text" required value={updateForm.plateNumber} onChange={e => setUpdateForm({ ...updateForm, plateNumber: e.target.value })} style={{ marginBottom: 0 }} />
            </div>
            <div>
              <label style={{ fontSize: '12px' }}>Model</label>
              <input type="text" required value={updateForm.model} onChange={e => setUpdateForm({ ...updateForm, model: e.target.value })} style={{ marginBottom: 0 }} />
            </div>
            <div>
              <label style={{ fontSize: '12px' }}>Capacity (kg)</label>
              <input type="number" required value={updateForm.capacityKg} onChange={e => setUpdateForm({ ...updateForm, capacityKg: e.target.value })} style={{ marginBottom: 0 }} />
            </div>
            <div>
              <label style={{ fontSize: '12px' }}>Status</label>
              <select value={updateForm.status} onChange={e => setUpdateForm({ ...updateForm, status: e.target.value })} style={{ marginBottom: 0, padding: '8px', borderRadius: '4px', border: '1px solid #ccc', minWidth: '150px' }}>
                <option value="idle">Idle</option>
                <option value="assigned">Assigned</option>
                <option value="en_route">En Route</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12px' }}>Maintenance Status</label>
              <select value={updateForm.maintenanceStatus} onChange={e => setUpdateForm({ ...updateForm, maintenanceStatus: e.target.value })} style={{ marginBottom: 0, padding: '8px', borderRadius: '4px', border: '1px solid #ccc', minWidth: '150px' }}>
                <option value="good">Good</option>
                <option value="needs_service">Needs Service</option>
                <option value="under_maintenance">Under Maintenance</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12px' }}>Last Service Date</label>
              <input type="date" value={updateForm.lastServiceDate} onChange={e => setUpdateForm({ ...updateForm, lastServiceDate: e.target.value })} style={{ marginBottom: 0 }} />
            </div>
            <div>
              <label style={{ fontSize: '12px' }}>Next Maintenance</label>
              <input type="date" value={updateForm.nextMaintenance} onChange={e => setUpdateForm({ ...updateForm, nextMaintenance: e.target.value })} style={{ marginBottom: 0 }} />
            </div>
            <button type="submit" style={{ height: '40px', backgroundColor: '#3b82f6' }}>Update</button>
            <button type="button" onClick={() => setShowUpdateModal(false)} style={{ height: '40px', backgroundColor: '#9ca3af' }}>Cancel</button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap', marginTop: '20px' }}>
        <input 
          type="text" placeholder="Search plate or model" 
          value={filters.searchText} onChange={e => setFilters({ ...filters, searchText: e.target.value, page: 1 })}
          style={{ flex: 1, minWidth: '200px' }}
        />
        <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value, page: 1 })}>
          <option value="">All Statuses</option>
          <option value="idle">Idle</option>
          <option value="assigned">Assigned</option>
          <option value="en_route">En Route</option>
          <option value="maintenance">Maintenance</option>
        </select>
      </div>

      {loading ? <p>Loading trucks...</p> : (
        <table className="user-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Plate Number</th>
              <th>Model</th>
              <th>Capacity (kg)</th>
              <th>Status</th>
              <th>Maintenance</th>
              <th>Driver</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {trucks.map(t => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td><strong>{t.plateNumber}</strong></td>
                <td>{t.model}</td>
                <td>{t.capacityKg}</td>
                <td style={{ textTransform: 'capitalize' }}>{t.status.replace('_', ' ')}</td>
                <td style={{ textTransform: 'capitalize' }}>{t.maintenanceStatus.replace('_', ' ')}</td>
                <td>{t.assignedDriverName || "Unassigned"}</td>
                <td>
                  <button onClick={() => navigate(`/dashboard/fleet/trucks/${t.id}`)} style={{ padding: '5px 10px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' }}>
                    View
                  </button>
                  <button onClick={() => handleUpdateClick(t)} style={{ padding: '5px 10px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' }}>
                    Update
                  </button>
                  <button onClick={() => handleDelete(t.id)} style={{ padding: '5px 10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Delete
                  </button>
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
    </div>
  );
}
