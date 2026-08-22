// src/components/PersonalInfo.jsx
import { useState, useEffect, useRef, useMemo } from "react";
import ProfileView from "./ProfileView";
import { getCurrentUser, getMyProfile, updateUser, createOrUpdateMyProfile } from "../api/user";
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { User, MapPin, Map, Lock, Bell, Check, Globe } from "lucide-react";
import "../styles/Profile.css";

// Fix for default marker icon missing in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import toast from "../utils/toast";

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

function ChangePassword() {
  return (
    <div className="nested-form-card">
      <h5 className="nested-form-title">Update Account Password</h5>
      <div className="form-grid-2" style={{ marginTop: '10px' }}>
        <div className="form-group">
          <label>Current Password</label>
          <input type="password" placeholder="••••••••" required />
        </div>
        <div className="form-group">
          <label>New Password</label>
          <input type="password" placeholder="••••••••" required />
        </div>
      </div>
      <div className="form-group" style={{ marginTop: '12px' }}>
        <label>Confirm New Password</label>
        <input type="password" placeholder="••••••••" required />
      </div>
      <button 
        type="button" 
        className="btn-accent" 
        style={{ marginTop: '14px', width: '100%' }}
        onClick={(e) => { e.preventDefault(); toast.success("Password updated successfully!"); }}
      >
        Change Password
      </button>
    </div>
  );
}

function NotificationPrefs() {
  return (
    <div className="nested-form-card">
      <h5 className="nested-form-title">Communication Preferences</h5>
      <div className="checkbox-group" style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
        <label className="checkbox-label">
          <input type="checkbox" defaultChecked />
          <span className="checkbox-text">
            <strong>Email Notifications</strong>
            <small>Receive collection reports and route updates via email</small>
          </span>
        </label>
        <label className="checkbox-label">
          <input type="checkbox" defaultChecked />
          <span className="checkbox-text">
            <strong>SMS Alerts</strong>
            <small>Get real-time pickup confirmations on your mobile device</small>
          </span>
        </label>
        <label className="checkbox-label">
          <input type="checkbox" />
          <span className="checkbox-text">
            <strong>Incident Push Alerts</strong>
            <small>Get notified instantly of vehicle or route delays</small>
          </span>
        </label>
      </div>
      <button 
        type="button" 
        className="btn-accent" 
        style={{ marginTop: '16px', width: '100%' }}
        onClick={(e) => { e.preventDefault(); toast.success("Preferences saved!"); }}
      >
        Save Preferences
      </button>
    </div>
  );
}

export default function PersonalInfo() {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const [form, setForm] = useState({
    id: null,
    fullName: "",
    email: "",
    phone: "",
    addressLine: "",
    subCity: "",
    orgName: "",
    wasteGenerationEstimateKg: "",
    languagePref: 0,
    latitude: "",
    longitude: ""
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const user = await getCurrentUser();
        let profile = {};
        try {
          profile = await getMyProfile();
        } catch (err) {
          // Profile might not exist yet, that's okay
        }
        
        setForm({
          id: user.id,
          fullName: user.fullName || "",
          email: user.email || "",
          phone: user.phone || "",
          languagePref: user.languagePref !== undefined ? user.languagePref : 0,
          addressLine: profile.addressLine || "",
          subCity: profile.subCity || "",
          orgName: profile.orgName || "",
          wasteGenerationEstimateKg: profile.wasteGenerationEstimateKg || "",
          latitude: profile.latitude || "",
          longitude: profile.longitude || ""
        });
      } catch (err) {
        console.error("Failed to load profile data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // 1. Update User Details
      await updateUser({
        fullName: form.fullName,
        phone: form.phone,
        languagePref: form.languagePref
      });

      // 2. Update Profile Details
      await createOrUpdateMyProfile({
        userId: form.id,
        addressLine: form.addressLine,
        subCity: form.subCity,
        orgName: form.orgName,
        wasteGenerationEstimateKg: form.wasteGenerationEstimateKg ? parseInt(form.wasteGenerationEstimateKg) : 0,
        latitude: form.latitude ? parseFloat(form.latitude) : null,
        longitude: form.longitude ? parseFloat(form.longitude) : null
      });

      toast.success("Profile updated successfully!");
      setSaved(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    }
  };

  if (loading) return <div className="profile-loading">Loading personal information...</div>;

  if (saved) {
    return (
      <div className="profile-wrapper">
        <div style={{ marginBottom: '16px' }}>
          <button className="btn-secondary" onClick={() => setSaved(false)}>← Back to Edit</button>
        </div>
        <ProfileView user={form} />
      </div>
    );
  }

  return (
    <div className="profile-wrapper">
      <div className="profile-header-title">
        <h2>Personal Profile</h2>
        <p>Manage your account credentials, contact coordinates, and geographic location</p>
      </div>

      <form className="profile-grid" onSubmit={handleSubmit}>
        {/* LEFT COLUMN: Input forms */}
        <div className="profile-left-col">
          {/* Card 1: Account Information */}
          <div className="profile-card animate-card">
            <div className="profile-card-header">
              <span className="icon"><User size={18} /></span>
              <h3>Account Details</h3>
            </div>
            
            <div className="form-grid-2">
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  placeholder="John Doe" 
                  required
                  value={form.fullName} 
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })} 
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input 
                  type="email" 
                  placeholder="email@example.com" 
                  disabled
                  value={form.email} 
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Phone Number</label>
                <input 
                  type="tel" 
                  placeholder="0911000000" 
                  required
                  value={form.phone} 
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} 
                />
              </div>
              <div className="form-group">
                <label>Language Preference</label>
                <select 
                  value={form.languagePref} 
                  onChange={(e) => setForm({ ...form, languagePref: parseInt(e.target.value) })}
                >
                  <option value={0}>English</option>
                  <option value={1}>Amharic</option>
                </select>
              </div>
            </div>
          </div>

          {/* Card 2: Address & Organization */}
          <div className="profile-card animate-card" style={{ animationDelay: '0.08s' }}>
            <div className="profile-card-header">
              <span className="icon"><MapPin size={18} /></span>
              <h3>Address &amp; Organization</h3>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Address Line</label>
                <input 
                  type="text" 
                  placeholder="e.g. Bole Road, House 102" 
                  required
                  value={form.addressLine} 
                  onChange={(e) => setForm({ ...form, addressLine: e.target.value })} 
                />
              </div>
              <div className="form-group">
                <label>Sub City</label>
                <input 
                  type="text" 
                  placeholder="e.g. Bole, Kirkos" 
                  required
                  value={form.subCity} 
                  onChange={(e) => setForm({ ...form, subCity: e.target.value })} 
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Organization Name (Optional)</label>
                <input 
                  type="text" 
                  placeholder="e.g. Acme Corp" 
                  value={form.orgName} 
                  onChange={(e) => setForm({ ...form, orgName: e.target.value })} 
                />
              </div>
              <div className="form-group">
                <label>Waste Estimate (kg/week)</label>
                <input 
                  type="number" 
                  placeholder="e.g. 50" 
                  value={form.wasteGenerationEstimateKg} 
                  onChange={(e) => setForm({ ...form, wasteGenerationEstimateKg: e.target.value })} 
                />
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="profile-actions">
            <button type="submit" className="btn-primary">
              <Check size={18} style={{ marginRight: '6px' }} />
              Save Profile Changes
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Map & Actions */}
        <div className="profile-right-col">
          {/* Card 3: Location Section */}
          <div className="profile-card animate-card" style={{ animationDelay: '0.12s' }}>
            <div className="profile-card-header">
              <span className="icon"><Map size={18} /></span>
              <h3>Geographic Location</h3>
            </div>
            
            <p className="card-instructions">
              Click on the map below or drag the marker to pinpoint your exact coordinates for pickups:
            </p>
            
            <div className="map-wrapper">
              <MapContainer 
                center={form.latitude && form.longitude ? [parseFloat(form.latitude), parseFloat(form.longitude)] : [9.03, 38.74]} 
                zoom={13} 
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker 
                  position={form.latitude && form.longitude ? { lat: parseFloat(form.latitude), lng: parseFloat(form.longitude) } : { lat: 9.03, lng: 38.74 }}
                  setPosition={(pos) => setForm({ 
                    ...form, 
                    latitude: pos.lat.toString(), 
                    longitude: pos.lng.toString() 
                  })}
                />
              </MapContainer>
            </div>
            
            <div className="form-grid-2">
              <div className="form-group">
                <label>Latitude</label>
                <input 
                  type="text" 
                  placeholder="Coordinates" 
                  readOnly
                  value={form.latitude} 
                />
              </div>
              <div className="form-group">
                <label>Longitude</label>
                <input 
                  type="text" 
                  placeholder="Coordinates" 
                  readOnly
                  value={form.longitude} 
                />
              </div>
            </div>
          </div>

          {/* Card 4: Settings & Security Drawer Options */}
          <div className="profile-card animate-card" style={{ animationDelay: '0.18s' }}>
            <div className="profile-card-header">
              <span className="icon"><Globe size={18} /></span>
              <h3>Security &amp; Options</h3>
            </div>

            <div className="settings-drawer-buttons">
              <button 
                type="button" 
                className={`btn-settings-toggle ${showPassword ? 'active' : ''}`}
                onClick={() => setShowPassword(!showPassword)}
              >
                <Lock size={16} />
                <span>{showPassword ? "Hide Password Form" : "Change Password"}</span>
              </button>

              <button 
                type="button" 
                className={`btn-settings-toggle ${showNotifications ? 'active' : ''}`}
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell size={16} />
                <span>{showNotifications ? "Hide Communication Settings" : "Notification Settings"}</span>
              </button>
            </div>

            {showPassword && <ChangePassword />}
            {showNotifications && <NotificationPrefs />}
          </div>
        </div>
      </form>
    </div>
  );
}
