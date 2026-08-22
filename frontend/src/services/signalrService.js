// src/services/signalrService.js
import * as signalR from "@microsoft/signalr";

const HUB_URL = "https://localhost:7029/hubs/notifications";

let connection = null;
const listeners = new Set();

export function onNotification(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback); // returns unsubscribe fn
}

function notifyListeners(notification) {
  listeners.forEach((cb) => {
    try { cb(notification); } catch (e) { console.error("SignalR listener error", e); }
  });
}

export async function startConnection() {
  if (connection && connection.state === signalR.HubConnectionState.Connected) return;

  const token = localStorage.getItem("token");

  connection = new signalR.HubConnectionBuilder()
    .withUrl(HUB_URL, {
      accessTokenFactory: () => token,
    })
    .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
    .configureLogging(signalR.LogLevel.Warning)
    .build();

  connection.on("ReceiveNotification", (notification) => {
    notifyListeners(notification);
  });

  connection.onreconnected(() => {
    console.log("SignalR reconnected");
  });

  connection.onclose(() => {
    console.log("SignalR connection closed");
  });

  try {
    await connection.start();
    console.log("SignalR connected to", HUB_URL);
  } catch (err) {
    console.warn("SignalR connection failed (hub may not be running):", err.message);
  }
}

export async function stopConnection() {
  if (connection) {
    await connection.stop();
    connection = null;
  }
}

export function getConnectionState() {
  return connection?.state ?? "Disconnected";
}

export function onDriverLocationUpdated(callback) {
  if (!connection) return () => {};
  connection.on("DriverLocationUpdated", callback);
  return () => connection.off("DriverLocationUpdated", callback);
}

export async function sendDriverLocation(lat, lng) {
  if (connection && connection.state === signalR.HubConnectionState.Connected) {
    try {
      await connection.invoke("UpdateDriverLocation", lat, lng);
    } catch (err) {
      console.error("Failed to send driver location via SignalR", err);
    }
  }
}
