import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { onDriverLocationUpdated } from "../services/signalrService";

import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

// Set default marker icon
L.Marker.prototype.options.icon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const truckIcon = L.divIcon({
  className: "",
  html: `<div style="font-size:24px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3))">🚛</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

export default function LiveDriverMap() {
  const [drivers, setDrivers] = useState({});

  useEffect(() => {
    const unsubscribe = onDriverLocationUpdated((data) => {
      setDrivers((prev) => ({
        ...prev,
        [data.driverId]: {
          id: data.driverId,
          name: data.driverName,
          lat: data.latitude,
          lng: data.longitude,
          timestamp: new Date(data.timestamp).getTime(),
        },
      }));
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Remove stale drivers (no updates for 2 minutes)
    const interval = setInterval(() => {
      setDrivers((prev) => {
        const now = Date.now();
        const updated = { ...prev };
        let changed = false;
        for (const [id, driver] of Object.entries(updated)) {
          if (now - driver.timestamp > 120000) { // 2 minutes
            delete updated[id];
            changed = true;
          }
        }
        return changed ? updated : prev;
      });
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, []);

  const driverList = Object.values(drivers);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Live Driver Tracking</h2>
      <p style={{ color: "#555" }}>
        Active drivers: <strong>{driverList.length}</strong>
      </p>

      <div style={{ height: "600px", width: "100%", borderRadius: "12px", overflow: "hidden", border: "1px solid #ddd" }}>
        <MapContainer center={[9.03, 38.74]} zoom={12} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {driverList.map((d) => (
            <Marker key={d.id} position={[d.lat, d.lng]} icon={truckIcon}>
              <Popup>
                <div style={{ textAlign: "center" }}>
                  <strong>{d.name}</strong><br />
                  <span style={{ fontSize: "12px", color: "#666" }}>
                    Updated: {new Date(d.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
