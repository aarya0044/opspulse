# OpsPulse – DevOps Incident Response & Reliability Intelligence Platform

OpsPulse is a full-stack MERN application designed for engineering teams to track production incidents, manage monitored services, generate structured post-incident reviews (postmortems), track preventive action items, and measure real Mean Time to Resolution (MTTR) from MongoDB data.

---

## Features & Functionality

- **Authentication & Session Security**: Registration and login with `bcryptjs` password hashing, HTTP-only JWT cookies (`SameSite=Lax`), protected API routes, and role-escalation prevention (`Admin` cannot be selected during public registration).
- **Operations Overview**: Real-time KPI cards (Total, Open, Active Critical, Resolved, MTTR), Recharts visualizations (Incident Trends, Severity, Status, Affected Services, Team Workload), and onboarding empty states.
- **Incident Management**: Full CRUD, search by title/description, filtering by severity/status/assignee/unassigned, sorting, pagination, comments, and embedded activity timeline.
- **Services Catalog**: Track monitored services (`Development`, `Staging`, `Production`), ownership, criticality, and live incident counts.
- **Incident Intelligence (Postmortems)**: Deterministic postmortem draft generator (`POST /api/postmortems/generate/:incidentId`) that pre-populates timeline, summary, and impact from resolved incidents, comments, and activity history.
- **Preventive Action Items**: Track follow-up tasks linked to incidents with `To Do` / `In Progress` / `Completed` statuses, priorities, due dates, and overdue filtering.
- **Reliability Analytics**: Database-calculated MTTR (`Total resolution duration / Number of resolved incidents`), MTTR trend over time, incident frequency, and recurring service patterns.
- **Interactive Onboarding Walkthrough**: Animated 5-step product story that auto-runs on first login and can be replayed anytime via the **Help** button or **How OpsPulse Works** on the login screen.

---

## Technologies Used

- **Frontend**: React.js, Vite, Recharts, Lucide React, Vitest, React Testing Library
- **Backend**: Node.js, Express.js, Mongoose ODM, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `express-validator`
- **Database**: MongoDB Atlas
- **Testing**: Jest, Supertest, Vitest

---

## Application Architecture

```text
opspulse-backend/
├── backend/
│   ├── server.js                  # Entry point & MongoDB connection
│   └── src/
│       ├── app.js                 # Express app, CORS, cookie-parser, error handling
│       ├── config/db.js           # Mongoose Atlas connection
│       ├── models/                # User, Incident, Comment, Service, Postmortem, ActionItem
│       ├── controllers/           # Business logic & MongoDB aggregations
│       ├── routes/                # REST API route definitions
│       ├── middleware/            # JWT auth (protect), ObjectId & express-validator
│       └── seed/seed.js           # Optional development seed script
├── frontend/
│   └── src/
│       ├── api/                   # Centralized fetch client & endpoint modules
│       ├── components/            # Dashboard, Incidents, Services, ActionItems, Postmortems, Analytics, Walkthrough
│       └── App.jsx                # Auth gate, sidebar/topbar shell, routing
└── docs/screenshots/              # Application screenshots
```

---

## Setup & Installation

### Prerequisites
- Node.js 18+
- MongoDB Atlas cluster (or local MongoDB)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your MongoDB Atlas URI and a strong `JWT_SECRET`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/opspulse?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
JWT_SECRET=your-random-secret-key
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```

---

## Running the Application

1. **Start the Backend** (Terminal 1):
   ```bash
   cd backend
   npm run dev
   ```
2. **Start the Frontend** (Terminal 2):
   ```bash
   cd frontend
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser and register your first account.

### Running Tests
- **Backend**: `cd backend && npm test` (runs Jest + Supertest against an isolated `opspulse_test` database)
- **Frontend**: `cd frontend && npx vitest run`
- **Production Build**: `cd frontend && npm run build`

---

## Screenshots

| Sign In & Onboarding | Operations Overview |
|---|---|
| ![Sign In](docs/screenshots/01-login.png) | ![Overview](docs/screenshots/02-overview.png) |

| Incidents Management | Preventive Action Items |
|---|---|
| ![Incidents](docs/screenshots/03-incidents.png) | ![Action Items](docs/screenshots/04-action-items.png) |

| Incident Intelligence (Postmortems) | Reliability Analytics |
|---|---|
| ![Postmortems](docs/screenshots/05-postmortems.png) | ![Analytics](docs/screenshots/06-analytics.png) |

---

## AI Development Experience (Code0 VS Code Extension)

During development, I used the **Code0 VS Code Extension** to accelerate implementation and verification across the following tasks:

1. **MongoDB Aggregation & MTTR Calculation**: Used Code0 to structure the `$facet` aggregation pipeline in `dashboardController.js` for calculating real MTTR (`resolvedAt - createdAt`), service counts, and daily incident trends. *Verified independently* by running Jest/Supertest assertions against `opspulse_test` with resolved and reopened incidents.
2. **JWT Cookie Authentication & Role Security**: Used Code0 to scaffold `authController.js` and `protect` middleware with `bcryptjs` and HTTP-only cookies. *Verified independently* by testing `401` responses on unauthenticated requests, `409` on duplicate emails, and `400` when attempting to pass `role: "Admin"` during registration.
3. **Deterministic Postmortem Generator**: Used Code0 to design `postmortemController.js` to merge incident `activity` logs and `Comment` records into a chronological timeline. *Verified independently* by resolving an incident, generating a draft, and confirming all comments and status changes appeared in order.
4. **Windows DNS `querySrv ECONNREFUSED` Debugging**: Used Code0 to diagnose why Node.js `c-ares` DNS refused SRV lookups for `mongodb+srv://` on Windows and applied `dns.setServers(['8.8.8.8', '1.1.1.1'])` in `db.js`. *Verified independently* by connecting and seeding MongoDB Atlas cleanly.
5. **Frontend Component & Test Suite**: Used Code0 to build modular React components with Recharts and Vitest/RTL tests. *Verified independently* by running `npx vitest run` (3/3 passing) and `npm run build`.
