import { useState, useEffect } from "react";
import { getAssignmentSuggestions, assignTask } from "../api/task";
import toast from "../utils/toast";

export default function AssignTaskModal({ requestId, onClose, onSuccess }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDriverId, setSelectedDriverId] = useState("");
  const [selectedTruckId, setSelectedTruckId] = useState("");

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const data = await getAssignmentSuggestions(requestId);
        setSuggestions(data);
        if (data && data.length > 0) {
          setSelectedDriverId(data[0].driverId);
          setSelectedTruckId(data[0].truckId);
        }
      } catch (err) {
        console.error("Failed to fetch suggestions", err);
        toast.error("Failed to load assignment suggestions.");
      } finally {
        setLoading(false);
      }
    };
    fetchSuggestions();
  }, [requestId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDriverId || !selectedTruckId) {
      toast.success("Please select a driver and a truck.");
      return;
    }

    try {
      await assignTask({
        requestId: parseInt(requestId),
        driverId: parseInt(selectedDriverId),
        truckId: parseInt(selectedTruckId)
      });
      toast.success("Task assigned successfully!");
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to assign task.");
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
      justifyContent: 'center', alignItems: 'center', zIndex: 1000
    }}>
      <div className="glass-card" style={{ width: '90%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h3>Assign Task for Request #{requestId}</h3>

        {loading ? (
          <p>Analyzing best drivers and trucks...</p>
        ) : suggestions.length === 0 ? (
          <div style={{ color: 'red', marginTop: '10px' }}>
            No available drivers or trucks found. Ensure you have active Staff and idle Trucks in good condition.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p><strong>Smart Suggestions</strong></p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {suggestions.map((s, index) => (
                <label key={`${s.driverId}-${s.truckId}`} style={{
                  display: 'block', padding: '15px', border: '1px solid #ccc',
                  borderRadius: '8px', cursor: 'pointer',
                  backgroundColor: selectedDriverId == s.driverId && selectedTruckId == s.truckId ? '#e0f2fe' : 'transparent'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input
                      type="radio"
                      name="suggestion"
                      checked={selectedDriverId == s.driverId && selectedTruckId == s.truckId}
                      onChange={() => {
                        setSelectedDriverId(s.driverId);
                        setSelectedTruckId(s.truckId);
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <strong>Option {index + 1}: Score {s.priorityScore}</strong>
                      <div style={{ fontSize: '14px', marginTop: '5px' }}>
                        Driver: {s.driverName} | Truck: {s.truckPlate}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                        {s.suggestionReason}
                      </div>
                    </div>
                  </div>
                </label>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" style={{ flex: 1 }}>Confirm Assignment</button>
              <button type="button" onClick={onClose} style={{ flex: 1, backgroundColor: '#9ca3af' }}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
