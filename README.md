# CareFlow AI

A SaaS platform for home care agencies: client management, caregiver management,
scheduling, clock-in/out, AI care notes, billing, and reporting.

## What's built so far

**Backend** (`/backend`) — Node.js + Express + PostgreSQL (via `pg`)
- Multi-tenant data model: every record is scoped to an `agency_id`
- JWT authentication (`/api/auth/register`, `/api/auth/login`)
- Client Management CRUD (`/api/clients`)
- Caregiver Management CRUD (`/api/caregivers`)
- Dashboard summary stats (`/api/dashboard/summary`)
- Database schema already includes tables for `shifts`, `care_notes`, and
  `invoices` so the next modules (Scheduling, Clock-In/Out, AI Care Notes,
  Billing) plug straight in without a schema rewrite.

**Frontend** (`/frontend`) — React + Vite + Tailwind CSS v4 + React Router
- Login / Register pages
- Agency Dashboard with live stats
- Client Management (list, add, edit, deactivate)
- Caregiver Management (list, add, edit, deactivate)
- Sidebar nav with placeholders for Scheduling, AI Care Notes, Billing, Reports
- Custom design system: warm neutral background, deep teal-ink primary color,
  Fraunces display type + Inter body type, and a "pulse" motif used for
  live/active status (a nod to shift check-ins)

## Not yet built

- Scheduling (calendar/shift assignment)
- Clock-In/Clock-Out (the mobile app's core feature — needs geolocation/time capture)
- AI Care Notes (needs an LLM integration to turn caregiver input into structured notes)
- Billing & Invoices (invoice generation, payment tracking)
- Reports (hours worked, visit compliance, revenue)
- Mobile app (React Native, for caregivers to clock in/out and view schedules)
- Role-based permissions beyond admin (office staff, caregiver logins)
- Deployment (hosting, environment config, HTTPS) — **done**, see below

## Running it locally

### Backend
Requires a Postgres database. Locally, either install Postgres or use a free
hosted one (Render/Supabase/Neon all offer free Postgres instances).

```bash
cd backend
npm install
cp .env.example .env   # then edit DATABASE_URL to point at your Postgres instance
npm start               # or: node src/server.js
# runs on http://localhost:4000, and creates tables automatically on first run
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# runs on http://localhost:5173
```

The frontend expects the backend at `http://localhost:4000/api` (set in
`frontend/.env` via `VITE_API_URL`).

### Try it
1. Go to `http://localhost:5173/register` and create an agency account.
2. You'll land on the Dashboard.
3. Add a few clients and caregivers to see them flow through to the dashboard stats.

## Live deployment

- Frontend: https://careflow-ai-sooty.vercel.app (Vercel)
- Backend: https://careflow-ai-backend-v3fc.onrender.com (Render)
- Database: Postgres (see deployment notes below)

## Suggested build order for what's next

1. **Scheduling** — assign caregivers to clients, calendar view. This unlocks
   Clock-In/Out and AI Care Notes, since both hang off a `shift`.
2. **Clock-In/Clock-Out** — starts as a web feature, then becomes the anchor
   screen of the mobile app.
3. **Mobile app (React Native)** — caregiver-focused: view schedule, clock
   in/out, submit care notes. Reuses the same backend API.
4. **AI Care Notes** — caregiver submits raw notes → LLM turns them into a
   structured, professional care note tied to the shift.
5. **Billing & Invoices** — generate invoices from completed shifts and hourly rates.
6. **Reports** — aggregate views across shifts, hours, and billing.
