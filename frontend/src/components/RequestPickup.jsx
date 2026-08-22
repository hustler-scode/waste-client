import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { createPickupRequest } from "../api/pickup";
import { getAllWasteTypes } from "../api/wastetype";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import "../styles/Profile.css";
import toast from "../utils/toast";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Flies the map to a GPS-located position (only when triggered)
function FlyToLocation({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) {
      map.flyTo([target.lat, target.lng], 16);
    }
  }, [target, map]);
  return null;
}

function LocationMarker({ position, setPosition }) {
  const map = useMapEvents({
    click(e) {
      setPosition(e.latlng);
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
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const [flyTo, setFlyTo] = useState(null); // GPS-triggered fly

  // "kg" or "bags"
  const [quantityMode, setQuantityMode] = useState("kg");

  const [form, setForm] = useState({
    wasteTypeId: "",
    quantityKg: "",
    quantityBags: "",
    pickupLat: "",
    pickupLng: "",
    addressLine: "",
    subCity: "",
    preferredDate: "",
    preferredTimeSlot: "morning",
    priority: "normal",
    notes: "",
    photoUrl: ""
  });

  const mapPosition = form.pickupLat && form.pickupLng
    ? { lat: parseFloat(form.pickupLat), lng: parseFloat(form.pickupLng) }
    : null;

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

  const handleAutoLocate = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const gpsPos = { lat: latitude, lng: longitude };
        setForm(prev => ({
          ...prev,
          pickupLat: latitude.toString(),
          pickupLng: longitude.toString()
        }));
        setFlyTo(gpsPos); // trigger map fly
        setLocating(false);
      },
      (err) => {
        console.error("Geolocation error:", err);
        toast.error("Unable to retrieve your location. Please allow location access and try again.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Concatenate address fields
      const pickupAddress = [form.addressLine, form.subCity]
        .filter(Boolean)
        .join(", ");

      // Resolve quantity: bags → multiply by 10kg average
      const resolvedQuantityKg = quantityMode === "kg"
        ? parseFloat(form.quantityKg)
        : parseFloat(form.quantityBags) * 10; // 1 bag ≈ 10 kg

      const payload = {
        wasteTypeId: parseInt(form.wasteTypeId),
        quantityKg: resolvedQuantityKg,
        pickupLat: parseFloat(form.pickupLat),
        pickupLng: parseFloat(form.pickupLng),
        pickupAddress,
        preferredDate: form.preferredDate,
        preferredTimeSlot: form.preferredTimeSlot,
        priority: form.priority,
        notes: form.notes,
        photoUrl: form.photoUrl
      };

      await createPickupRequest(payload);
      toast.success("Pickup request submitted successfully!");
      navigate("/dashboard/pickup/list");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="profile-loading">Loading waste types...</div>;

  return (
    <div className="profile-wrapper">
      {/* Page Header */}
      <div className="profile-header-title">
        <h2>Request Pickup</h2>
        <p>Fill in the details below to schedule a waste collection pickup at your location</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="profile-grid">
          {/* ── LEFT COLUMN ── */}
          <div className="profile-left-col">

            {/* Card 1: Waste Details */}
            <div className="profile-card animate-card">
              <div className="profile-card-header">
                <span className="icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                </span>
                <h3>Waste Details</h3>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Waste Type</label>
                  <select
                    required
                    value={form.wasteTypeId}
                    onChange={(e) => setForm({ ...form, wasteTypeId: e.target.value })}
                  >
                    {wasteTypes.map(wt => (
                      <option key={wt.id} value={wt.id}>{wt.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Priority</label>
                  <select
                    required
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  >
                    <option value="normal">Normal</option>
                    <option value="urgent">Urgent</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </div>
              </div>

              {/* Quantity toggle */}
              <div className="form-group">
                <label>Quantity</label>
                {/* Toggle pills */}
                <div style={{
                  display: 'flex',
                  gap: '0',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  marginBottom: '10px',
                  width: 'fit-content'
                }}>
                  <button
                    type="button"
                    onClick={() => setQuantityMode("kg")}
                    style={{
                      padding: '8px 20px',
                      border: 'none',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '13px',
                      transition: 'all 0.15s',
                      background: quantityMode === "kg" ? 'linear-gradient(135deg, #10b981, #059669)' : '#ffffff',
                      color: quantityMode === "kg" ? '#ffffff' : '#64748b',
                    }}
                  >
                    ⚖️ Weight (kg)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuantityMode("bags")}
                    style={{
                      padding: '8px 20px',
                      border: 'none',
                      borderLeft: '1px solid #cbd5e1',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '13px',
                      transition: 'all 0.15s',
                      background: quantityMode === "bags" ? 'linear-gradient(135deg, #10b981, #059669)' : '#ffffff',
                      color: quantityMode === "bags" ? '#ffffff' : '#64748b',
                    }}
                  >
                    🗑️ Garbage Bags
                  </button>
                </div>

                {quantityMode === "kg" ? (
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    placeholder="e.g. 12.5"
                    value={form.quantityKg}
                    onChange={(e) => setForm({ ...form, quantityKg: e.target.value })}
                  />
                ) : (
                  <input
                    type="number"
                    step="1"
                    min="1"
                    required
                    placeholder="e.g. 3 bags"
                    value={form.quantityBags}
                    onChange={(e) => setForm({ ...form, quantityBags: e.target.value })}
                  />
                )}
                <small style={{ color: '#94a3b8', fontSize: '11px' }}>
                  {quantityMode === "kg"
                    ? "Enter the approximate weight of your waste in kilograms."
                    : "Enter the number of standard garbage bags (1 bag ≈ 10 kg)."}
                </small>
              </div>
            </div>

            {/* Card 2: Pickup Address */}
            <div className="profile-card animate-card" style={{ animationDelay: '0.08s' }}>
              <div className="profile-card-header">
                <span className="icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>
                </span>
                <h3>Pickup Address</h3>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Address Line</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bole Road, House 102"
                    value={form.addressLine}
                    onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Sub City</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bole, Kirkos"
                    value={form.subCity}
                    onChange={(e) => setForm({ ...form, subCity: e.target.value })}
                  />
                </div>
              </div>

              <p className="card-instructions" style={{ margin: 0 }}>
                Both fields will be combined into a single address (e.g. "Bole Road, House 102, Bole") when submitted.
              </p>
            </div>

            {/* Card 3: Schedule */}
            <div className="profile-card animate-card" style={{ animationDelay: '0.12s' }}>
              <div className="profile-card-header">
                <span className="icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                </span>
                <h3>Schedule</h3>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>Preferred Date</label>
                  <input
                    type="date"
                    required
                    value={form.preferredDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Preferred Time Slot</label>
                  <select
                    required
                    value={form.preferredTimeSlot}
                    onChange={(e) => setForm({ ...form, preferredTimeSlot: e.target.value })}
                  >
                    <option value="morning">🌅 Morning</option>
                    <option value="afternoon">☀️ Afternoon</option>
                    <option value="evening">🌆 Evening</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Card 4: Additional Info */}
            <div className="profile-card animate-card" style={{ animationDelay: '0.16s' }}>
              <div className="profile-card-header">
                <span className="icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                </span>
                <h3>Additional Information</h3>
              </div>

              <div className="form-group">
                <label>Notes (Optional)</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows="3"
                  placeholder="Any special instructions for the collector..."
                  style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    outline: 'none',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    color: '#334155',
                    resize: 'vertical',
                    transition: 'border-color 0.15s, box-shadow 0.15s'
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = '#10b981';
                    e.target.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.15)';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = '#cbd5e1';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div className="form-group">
                <label>Photo URL (Optional)</label>
                <input
                  type="url"
                  value={form.photoUrl}
                  onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                  placeholder="https://example.com/photo.jpg"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="profile-actions">
              <button
                type="submit"
                className="btn-primary"
                disabled={submitting}
                style={{ minWidth: '180px' }}
              >
                {submitting ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px', animation: 'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                    Submitting...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}><polyline points="20 6 9 17 4 12"/></svg>
                    Request Pickup
                  </>
                )}
              </button>
            </div>
          </div>

          {/* ── RIGHT COLUMN: Map ── */}
          <div className="profile-right-col">
            <div className="profile-card animate-card" style={{ animationDelay: '0.1s' }}>
              <div className="profile-card-header">
                <span className="icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                </span>
                <h3>Pickup Location</h3>
              </div>

              <p className="card-instructions">
                Click on the map or drag the marker to pin your exact pickup location. You can also use the button below to auto-detect your current position.
              </p>

              {/* Auto-locate button */}
              <button
                type="button"
                onClick={handleAutoLocate}
                disabled={locating}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  border: '1px solid #bfdbfe',
                  background: locating ? '#eff6ff' : '#eff6ff',
                  color: '#2563eb',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: locating ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s ease',
                  width: '100%',
                  opacity: locating ? 0.75 : 1
                }}
                onMouseEnter={e => { if (!locating) e.currentTarget.style.background = '#dbeafe'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#eff6ff'; }}
              >
                {locating ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 1s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                    Detecting Location...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>
                    Use My Current Location
                  </>
                )}
              </button>

              {/* Map */}
              <div className="map-wrapper">
                <MapContainer
                  center={mapPosition ? [mapPosition.lat, mapPosition.lng] : [9.03, 38.74]}
                  zoom={13}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <LocationMarker
                    position={mapPosition || { lat: 9.03, lng: 38.74 }}
                    setPosition={(pos) => setForm(prev => ({
                      ...prev,
                      pickupLat: pos.lat.toString(),
                      pickupLng: pos.lng.toString()
                    }))}
                  />
                  {flyTo && <FlyToLocation target={flyTo} />}
                </MapContainer>
              </div>

              {/* Coordinates display */}
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Latitude</label>
                  <input
                    type="text"
                    placeholder="Click map to set"
                    readOnly
                    required
                    value={form.pickupLat}
                    style={{ background: '#f8fafc', color: '#475569' }}
                  />
                </div>
                <div className="form-group">
                  <label>Longitude</label>
                  <input
                    type="text"
                    placeholder="Click map to set"
                    readOnly
                    required
                    value={form.pickupLng}
                    style={{ background: '#f8fafc', color: '#475569' }}
                  />
                </div>
              </div>

              {mapPosition && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'rgba(16, 185, 129, 0.08)',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  <span style={{ fontSize: '12px', color: '#059669', fontWeight: 600 }}>
                    Location pinned successfully
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </form>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
