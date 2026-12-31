# TRUEVALUE LeadFlow

A full-stack lead tracking application for managing customer enquiries, follow-ups, and deal status. Built with React + TypeScript + Vite on the frontend and an Express + Prisma + PostgreSQL API on the backend.

## Features

- **Dashboard overview** with lead counts by status, upcoming/overdue follow-ups, and recent activity
- **Lead management** — create, view, edit, filter, search, and delete leads, with 10 leads per page on the All Leads page
- **Status workflow** — `New`, `Contacted`, `Won`, `Lost`
- **Follow-up tracking** — upcoming and overdue follow-up dates
- **Validation** — client-side Zod validation (React Hook Form) and matching server-side Zod validation; creating a lead requires all fields (name, unique email, unique Indian/international phone, status, follow-up date), while edits allow partial updates
- **Feedback UI** — loading states, error states, confirmation dialogs, and toasts

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Hook Form, Zod 4, Lucide icons, Oxlint |
| Backend | Node.js, Express 4, TypeScript, Prisma 6, Zod 4, CORS |
| Database | PostgreSQL (case-insensitive unique email index) |

## Prerequisites

- Node.js 20+ and npm
- PostgreSQL 14+ running locally (default port `5432`)
- Git (for cloning/pushing)

## Getting Started

### 1. Clone and install dependencies

```bash
git clone https://github.com/Janiyash/truevalue-lead-tracker.git
cd truevalue-lead-tracker

npm install
npm install --prefix server
```

### 2. Configure environment variables

Copy the example files and fill in your local values:

```bash
copy .env.example .env
copy server\.env.example server\.env
```

| File | Variable | Description |
| --- | --- | --- |
| `.env` | `VITE_API_URL` | API base URL used by the frontend (default `http://localhost:4000/api`) |
| `server/.env` | `DATABASE_URL` | PostgreSQL connection string for the `truevalue_leads` database |
| `server/.env` | `PORT` | API port (default `4000`) |
| `server/.env` | `CLIENT_ORIGIN` | Allowed frontend origin for CORS (default `http://localhost:5173`) |

Create the database if it does not already exist, then apply the migrations and generate the Prisma client:

```bash
cd server
npx prisma migrate deploy
npm run prisma:generate
cd ..
```

> `.env` files are ignored by Git. Never commit real database credentials.

### 3. Optional seed data

```bash
# Three sample leads (skips if leads already exist)
npm run prisma:seed --prefix server

# Ten realistic Indian customer leads (idempotent, protects existing records)
npm run prisma:seed:leads --prefix server
```

`prisma:seed:leads` checks existing emails and names before inserting and uses `skipDuplicates`, so re-running it never creates duplicates or modifies existing records.

### 4. Run the application

In one terminal, start the API server:

```bash
npm run dev --prefix server
```

In another terminal, start the frontend:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API health check: http://localhost:4000/api/health

### 5. Build and checks

```bash
npm run lint          # Oxlint
npm run build         # TypeScript project build + Vite production bundle
npm run typecheck --prefix server
npm run build --prefix server
```

## API Reference

Base URL: `/api` (default `http://localhost:4000/api`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check (`{ "status": "ok" }`) |
| `GET` | `/leads` | List all leads |
| `GET` | `/leads/:id` | Get a single lead by UUID |
| `POST` | `/leads` | Create a lead (all fields required) |
| `PUT` | `/leads/:id` | Update one or more fields of a lead |
| `DELETE` | `/leads/:id` | Delete a lead |

Example `POST /leads` body:

```json
{
  "name": "Priya Nair",
  "email": "priya.nair@example.com",
  "phone": "+91 98450 12345",
  "status": "New",
  "followUpDate": "2027-01-02T10:00:00.000Z"
}
```

Validation errors return HTTP `400` with `{ "error": { "message", "details" } }`; duplicate emails or phone numbers return HTTP `409` with `details.field` set to `email` or `phone`.

## Data Model

`Lead` (Prisma / PostgreSQL):

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String @id @default(uuid())` | UUID primary key |
| `name` | `String` | Required, 2–100 characters |
| `email` | `String?` | Unique (case-insensitive) when present, max 254 characters |
| `phone` | `String?` | 7–15 digits when present; unique after digit normalization (ignores formatting and a leading `+91`) |
| `status` | `LeadStatus` | `New`, `Contacted`, `Won`, `Lost` (default `New`) |
| `followUpDate` | `DateTime?` | Optional follow-up timestamp |
| `createdAt` | `DateTime @default(now())` | Creation timestamp |
| `updatedAt` | `DateTime @updatedAt` | Last update timestamp |

## Project Structure

```text
.
├── src/                     # React frontend
│   ├── components/          # Layout, dashboard, leads, feedback, UI components
│   ├── hooks/               # useLeads state hook
│   ├── lib/                 # API client, schemas, formatters, constants
│   ├── pages/               # Dashboard, All Leads, Follow-ups, Settings
│   └── types/               # Shared TypeScript types
├── server/                  # Express + Prisma backend
│   ├── prisma/              # Schema, migrations, seed scripts
│   └── src/                 # Routes, controllers, validation, middleware
├── .env.example             # Frontend env template
└── server/.env.example      # Backend env template
```
