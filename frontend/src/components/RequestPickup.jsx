import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { createPickupRequest } from "../api/pickup";
import { getAllWasteTypes } from "../api/wastetype";
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function LocationMarker({ position, setPosition }) {
  const map = useMapEvents({
    click(e) {
      setPosition(e.latlng);
      map.flyTo(e.latlng, map.getZoom());
    },
  });

  const markerRef = useRef(null);
  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          setPosition(marker.getLatLng());
        }
      },
    }),
    [setPosition],
  );

  return position === null ? null : (
    <Marker
      draggable={true}
      eventHandlers={eventHandlers}
      position={position}
      ref={markerRef}
    />
  );
}

export default function RequestPickup() {
  const navigate = useNavigate();
  const [wasteTypes, setWasteTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    wasteTypeId: "",
    quantityKg: "",
    pickupLat: "",
    pickupLng: "",
    pickupAddress: "",
    preferredDate: "",
    preferredTimeSlot: "morning",
    priority: "normal",
    notes: "",
    photoUrl: ""
  });

  useEffect(() => {
    const fetchWasteTypes = async () => {
      try {
        const types = await getAllWasteTypes();
        setWasteTypes(types);
        if (types.length > 0) {
          setForm(prev => ({ ...prev, wasteTypeId: types[0].id }));
        }
      } catch (err) {
        console.error("Failed to load waste types", err);
      } finally {
        setLoading(false);
      }
    };
    fetchWasteTypes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        wasteTypeId: parseInt(form.wasteTypeId),
        quantityKg: parseFloat(form.quantityKg),
        pickupLat: parseFloat(form.pickupLat),
        pickupLng: parseFloat(form.pickupLng)
      };
      
      await createPickupRequest(payload);
      alert("Pickup request submitted successfully!");
      navigate("/dashboard/pickup/list");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit request.");
    }
  };

  if (loading) return <div className="glass-card">Loading...</div>;

  return (
    <form className="glass-card" onSubmit={handleSubmit}>
      <h3>Request Pickup</h3>
      
      <label>Waste Type:</label>
      <select required value={form.wasteTypeId} onChange={(e) => setForm({ ...form, wasteTypeId: e.target.value })}>
        {wasteTypes.map(wt => (
          <option key={wt.id} value={wt.id}>{wt.name}</option>
        ))}
      </select>

      <label>Quantity (kg):</label>
      <input type="number" step="0.1" required value={form.quantityKg} onChange={(e) => setForm({ ...form, quantityKg: e.target.value })} />

      <label>Pickup Address:</label>
      <input type="text" required value={form.pickupAddress} onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })} />

      <label>Pickup Location (Map):</label>
      <div style={{ height: '300px', width: '100%', marginBottom: '10px', borderRadius: '8px', overflow: 'hidden' }}>
        <MapContainer 
          center={form.pickupLat && form.pickupLng ? [parseFloat(form.pickupLat), parseFloat(form.pickupLng)] : [9.03, 38.74]} 
          zoom={13} 
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker 
            position={form.pickupLat && form.pickupLng ? { lat: parseFloat(form.pickupLat), lng: parseFloat(form.pickupLng) } : { lat: 9.03, lng: 38.74 }}
            setPosition={(pos) => setForm({ 
              ...form, 
              pickupLat: pos.lat.toString(), 
              pickupLng: pos.lng.toString() 
            })}
          />
        </MapContainer>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
        <input type="text" placeholder="Latitude" readOnly value={form.pickupLat} style={{ flex: 1, marginBottom: 0 }} required />
        <input type="text" placeholder="Longitude" readOnly value={form.pickupLng} style={{ flex: 1, marginBottom: 0 }} required />
      </div>

      <label>Preferred Date:</label>
      <input type="date" required value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} />

      <label>Preferred Time Slot:</label>
      <select required value={form.preferredTimeSlot} onChange={(e) => setForm({ ...form, preferredTimeSlot: e.target.value })}>
        <option value="morning">Morning</option>
        <option value="afternoon">Afternoon</option>
        <option value="evening">Evening</option>
      </select>

      <label>Priority:</label>
      <select required value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
        <option value="normal">Normal</option>
        <option value="urgent">Urgent</option>
        <option value="emergency">Emergency</option>
      </select>

      <label>Notes (Optional):</label>
      <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows="3"></textarea>

      <label>Photo URL (Optional):</label>
      <input type="url" value={form.photoUrl} onChange={(e) => setForm({ ...form, photoUrl: e.target.value })} placeholder="https://example.com/photo.jpg" />

      <button type="submit" style={{ marginTop: '20px' }}>Request Pickup</button>
    </form>
  );
}
