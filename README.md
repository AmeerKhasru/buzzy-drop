# BuzzyDrop - Full-Stack Ride & Delivery Dispatch Platform

**BuzzyDrop** is a full-stack ride-hailing and on-demand package delivery dispatch platform built with **Node.js, Express, TypeScript, PostgreSQL**, and **React**. It enforces strict ride lifecycle state machines, dual-layer concurrency controls (`FOR UPDATE` row-level locking + optimistic `version` checks), role-based access control (RBAC), and complete audit trails.

- **Live Site:** https://buzzydrop.netlify.app
- **Backend API:** https://buzzy-drop-api.vercel.app
---

## Key Features

- **Role-Based Access Control (RBAC):** Dedicated authentication, protected routes, and specialized dashboards for **Customers**, **Drivers**, and **Admins**.
- **Ride & Delivery Dispatch:** Customers can request either passenger rides (`ride`) or parcel deliveries (`delivery`) with pickup/dropoff locations, package notes, and fare estimates.
- **Driver Availability & Trip Lifecycle:** Drivers toggle between `offline` and `available`, accept open dispatch requests, and progress trips through `assigned` → `in_transit` → `completed`.
- **Concurrency Safety:** Prevents double-booking and race conditions using PostgreSQL pessimistic locking (`SELECT ... FOR UPDATE`) alongside optimistic concurrency control (`version` increments).
- **State Machine Validation:** Guarantees valid status transitions and rejects illegal state jumps at the service layer.
- **Audit Trail Logging:** Every status transition is recorded in `ride_logs` with timestamp, previous/next states, and the user who triggered the change.

---

## Tech Stack

### Backend
- **Runtime & Framework:** Node.js, Express.js (v5), TypeScript
- **Database:** PostgreSQL (`pg`)
- **Validation & Security:** Zod (v4), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`

### Frontend
- **Framework & Build Tool:** React (v19), TypeScript, Vite
- **Styling & Icons:** Tailwind CSS (v4), Lucide React
- **Routing & HTTP Client:** React Router DOM, Axios (with JWT request interceptors)

---

## Project Structure

```text
buzzy-drop/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection & table initialization
│   │   ├── middlewares/     # JWT auth, RBAC guards, Zod validation, error handler
│   │   ├── modules/         # Auth, Drivers, and Rides (routes, controllers, services, schemas)
│   │   ├── types/           # Express Request type extensions
│   │   ├── app.ts           # Express app & CORS configuration
│   │   └── server.ts        # Entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance with auth interceptors
│   │   ├── components/      # Navbar, ProtectedRoute, StatusBadge, RideLogsModal
│   │   ├── context/         # AuthContext for session persistence
│   │   ├── pages/           # Login, Signup, CustomerDashboard, DriverDashboard
│   │   ├── types/           # Shared TypeScript interfaces & union types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
