# Waste Collection Management System (WCMS)

A modern, full-stack waste management platform designed to optimize garbage collection, automate driver scheduling, calculate optimal routing, track trucks/incidents, and facilitate pickup requests in real time.

---

## 🏗️ Architecture Overview

The system is split into two primary components:
1. **Frontend (React + Vite)**: A responsive single-page application built using React, styled with Tailwind CSS, leveraging Leaflet for mapping, and using SignalR for instant notification delivery.
2. **Backend (ASP.NET Core Web API)**: A robust REST API backed by SQL Server (using Entity Framework Core) that handles business logic, real-time hubs, JWT authentication, and automated email processing via background services.

```mermaid
graph TD
    A[React Client] <-->|SignalR / HTTPs| B(ASP.NET Core Web API)
    B <-->|EF Core| C[(SQL Server Database)]
    B -->|Background Service| D[SMTP Email Server]
```

---

## ✨ Key Features

- **📊 Dashboard & Analytics**: High-level metrics for managers detailing total waste collected, completed tasks, active trucks, and pending pickup requests.
- **🗺️ Live Driver Map**: A real-time Leaflet map showing active trucks and driver coordinates to track operations on the fly.
- **📅 Pickup Request Management**: Allows residents or commercial clients to submit waste pickup requests with weight estimates, waste types, preferred timings, and locations.
- **📋 Task & Driver Assignment**: Automated and manual task allocation interfaces to match drivers and trucks with pending pickup routes.
- **⚠️ Incident Reporting**: Live logging of issues (e.g., truck breakdowns, blocked routes, extreme weather) with notifications sent to administrators.
- **🚛 Truck & Fleet Registry**: Fleet management tracking truck license plates, storage capacity, maintenance statuses, and fuel consumption logs.
- **🔐 Role-Based Access Control (RBAC)**: Fine-grained permissions securing routes and API endpoints for Admins, Managers, Drivers, and Users.
- **🔔 Real-time Notifications**: Instant status updates using ASP.NET Core SignalR hubs.
- **📧 Background Emailer**: Scheduled SMTP task processor sending reminders to inactive users and tracking dispatch status updates.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18 (TypeScript / JSX)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS / Vanilla CSS
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Maps**: Leaflet & React-Leaflet
- **Real-Time Client**: Microsoft SignalR Client
- **Charts**: Chart.js & React-Chartjs-2

### Backend
- **Framework**: .NET 8.0 (ASP.NET Core Web API)
- **ORM**: Entity Framework Core
- **Database**: MS SQL Server
- **Real-Time Hub**: SignalR Hubs
- **Security**: JWT Bearer Tokens & BCrypt password hashing
- **Task Runner**: BackgroundService (Scheduled Tasks / SMTP dispatch)
- **API Documentation**: Swagger UI

---

## 🚀 Getting Started

### Prerequisites
- [.NET SDK 8.0+](https://dotnet.microsoft.com/download)
- [Node.js (v18+) & npm](https://nodejs.org/)
- [SQL Server instance](https://www.microsoft.com/en-us/sql-server/)

---

### Backend Setup (`wcms-web-api`)
1. Open the backend project directory:
   ```bash
   cd C:\one drive\desktop\windowsexercise\wcms-web-api
   ```
2. Configure your connection string and credentials in `appsettings.json` or `.env` file:
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Server=YOUR_SERVER;Database=WcmsDb;Trusted_Connection=True;TrustServerCertificate=True;"
   }
   ```
3. Restore packages:
   ```bash
   dotnet restore
   ```
4. Run migrations to create the database schema:
   ```bash
   dotnet ef database update
   ```
5. Launch the backend API using the HTTPS dev profile:
   ```bash
   dotnet run --launch-profile https
   ```
   *The server will start listening at `https://localhost:7029`.*

---

### Frontend Setup (`wcms-web-app/frontend`)
1. Open the frontend folder:
   ```bash
   cd c:\one drive\desktop\fourth_year\Demo_Projects\wcms-web-app\frontend
   ```
2. Install the necessary package dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The client will start listening at `http://localhost:5173/`.*
4. Open `http://localhost:5173/` in your browser. (Note: Make sure to accept/allow self-signed HTTPS certificate at `https://localhost:7029/api/Auth` in your browser if prompted).
