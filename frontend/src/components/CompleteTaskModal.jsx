import { useState } from "react";
import { completeTask } from "../api/task";
import toast from "../utils/toast";

export default function CompleteTaskModal({ taskId, onClose, onSuccess }) {
  const [form, setForm] = useState({
    actualDistanceKm: "",
    fuelUsedLiters: "",
    photoUrl: ""
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await completeTask(taskId, {
        actualDistanceKm: parseFloat(form.actualDistanceKm),
        fuelUsedLiters: parseFloat(form.fuelUsedLiters),
        photoUrl: form.photoUrl || null
      });
      toast.success("Task completed successfully!");
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to complete task.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
      justifyContent: 'center', alignItems: 'center', zIndex: 1000
    }}>
      <div className="glass-card" style={{ width: '90%', maxWidth: '400px' }}>
        <h3>Complete Task #{taskId}</h3>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label>Actual Distance Driven (km)</label>
            <input 
              type="number" 
              step="0.1" 
              required 
              value={form.actualDistanceKm} 
              onChange={e => setForm({ ...form, actualDistanceKm: e.target.value })} 
            />
          </div>
          
          <div>
            <label>Fuel Used (Liters)</label>
            <input 
              type="number" 
              step="0.1" 
              required 
              value={form.fuelUsedLiters} 
              onChange={e => setForm({ ...form, fuelUsedLiters: e.target.value })} 
            />
          </div>

          <div>
            <label>Photo URL (Optional)</label>
            <input 
              type="url" 
              value={form.photoUrl} 
              onChange={e => setForm({ ...form, photoUrl: e.target.value })} 
              placeholder="https://example.com/photo.jpg"
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button type="submit" disabled={loading} style={{ flex: 1, backgroundColor: '#22c55e' }}>
              {loading ? "Submitting..." : "Confirm"}
            </button>
            <button type="button" onClick={onClose} disabled={loading} style={{ flex: 1, backgroundColor: '#9ca3af' }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
