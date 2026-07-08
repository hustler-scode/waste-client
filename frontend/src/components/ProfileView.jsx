// src/components/ProfileView.jsx
import { User, MapPin, Mail, Phone, Globe, Scale } from "lucide-react";

export default function ProfileView({ user }) {
  const getLanguageName = (pref) => {
    return pref === 1 ? "Amharic" : "English";
  };

  return (
    <div className="profile-view-card">
      <div className="profile-view-header">
        <div className="profile-avatar">
          {user.fullName ? user.fullName.split(" ").map(n => n[0]).join("").toUpperCase() : "U"}
        </div>
        <div className="profile-header-text">
          <h3>{user.fullName}</h3>
          <p className="profile-role-badge">Customer Profile</p>
        </div>
      </div>

      <div className="profile-view-details">
        <div className="details-section">
          <h4>Account Details</h4>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-icon"><Mail size={16} /></span>
              <div className="detail-content">
                <span className="detail-label">Email Address</span>
                <span className="detail-value">{user.email || "—"}</span>
              </div>
            </div>

            <div className="detail-item">
              <span className="detail-icon"><Phone size={16} /></span>
              <div className="detail-content">
                <span className="detail-label">Phone Number</span>
                <span className="detail-value">{user.phone || "—"}</span>
              </div>
            </div>

            <div className="detail-item">
              <span className="detail-icon"><Globe size={16} /></span>
              <div className="detail-content">
                <span className="detail-label">Language</span>
                <span className="detail-value">{getLanguageName(user.languagePref)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="details-section">
          <h4>Address &amp; Operations</h4>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-icon"><MapPin size={16} /></span>
              <div className="detail-content">
                <span className="detail-label">Address</span>
                <span className="detail-value">
                  {user.addressLine ? `${user.addressLine}, Sub-city: ${user.subCity}` : "—"}
                </span>
              </div>
            </div>

            {user.orgName && (
              <div className="detail-item">
                <span className="detail-icon"><User size={16} /></span>
                <div className="detail-content">
                  <span className="detail-label">Organization</span>
                  <span className="detail-value">{user.orgName}</span>
                </div>
              </div>
            )}

            <div className="detail-item">
              <span className="detail-icon"><Scale size={16} /></span>
              <div className="detail-content">
                <span className="detail-label">Weekly Waste Estimate</span>
                <span className="detail-value">{user.wasteGenerationEstimateKg || "0"} kg/week</span>
              </div>
            </div>
          </div>
        </div>

        {user.latitude && user.longitude && (
          <div className="details-section">
            <h4>Geographic Position</h4>
            <div className="details-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
              <div className="detail-item">
                <div className="detail-content">
                  <span className="detail-label">Latitude</span>
                  <span className="detail-value" style={{ fontFamily: "monospace", fontSize: "13px" }}>
                    {parseFloat(user.latitude).toFixed(6)}
                  </span>
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-content">
                  <span className="detail-label">Longitude</span>
                  <span className="detail-value" style={{ fontFamily: "monospace", fontSize: "13px" }}>
                    {parseFloat(user.longitude).toFixed(6)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}