# ClientHub — Full-Stack Client Directory

A production-quality, responsive Full-Stack Client Directory Management System built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Express REST API**, **Zod validation**, and **Supabase PostgreSQL** support (with automatic local persistent demo storage when Supabase credentials are not yet configured).

---

## Features

- **Live Dashboard & Metrics**: Real-time statistics for Total Clients, Active Clients, Inactive Clients, and Recently Added (last 7 days), plus category breakdown.
- **Complete CRUD Lifecycle**:
  - **Create**: Validated client onboarding form with required & optional fields, reset button, and duplicate-email detection (`409 Conflict`).
  - **Read**: Structured directory table + dedicated client detail view (`/clients/:id`) showing contact details, company location, notes, and timestamps.
  - **Update**: Pre-populated edit form (`/clients/:id/edit`) with inline validation and automatic `updated_at` updates.
  - **Delete**: Confirmation modal preventing accidental deletion with automatic metric refresh.
- **Search, Filter, Sort & Pagination**:
  - Live debounced search across first name, last name, full name, email, company, and phone.
  - Combined filters for Status (`Active`, `Inactive`, `Prospect`) and Category (`Individual`, `Startup`, `Small Business`, `Enterprise`, `Other`).
  - Multi-column sorting and server-side pagination.
- **Security & Validation**:
  - Dual-layer Zod validation on both frontend forms and backend API routes.
  - `SUPABASE_SERVICE_ROLE_KEY` stays strictly server-side and is never exposed to browser code.
  - Safe URL sanitization for external website links.

---

## Project Structure

```text
├── server.ts                      # Express server + Vite middleware + SPA fallback
├── server/
│   ├── db.ts                      # Dual-mode storage adapter (Supabase PostgreSQL or local persistent JSON)
│   ├── seedData.ts                # 18 realistic fictional clients for initial demo seeding
│   └── routes/
│       └── clients.ts             # REST API endpoints (/api/clients, /api/stats, /api/health)
├── src/
│   ├── App.tsx                    # Client-side router & app shell
│   ├── index.css                  # Tailwind CSS v4 & typography tokens
│   ├── types/client.ts            # Shared TypeScript interfaces & enums
│   ├── lib/validations.ts         # Shared Zod schemas & safe URL helpers
│   ├── components/
│   │   ├── layout/                # Fixed sidebar, mobile drawer, top header
│   │   ├── dashboard/             # KPI stat cards & overview widgets
│   │   ├── clients/               # Directory table, detail view, delete modal
│   │   ├── forms/                 # Reusable Create/Edit client form
│   │   └── ui/                    # Toast notifications, skeletons, 404/error views
├── supabase/
│   ├── schema.sql                 # PostgreSQL table, constraints, indexes, trigger & RLS
│   └── seed.sql                   # 18 synthetic client rows
├── docs/
│   └── ClientHub_Presentation.md  # 14-slide project presentation outline
├── .env.example                   # Environment variable template
└── package.json
```

---

## API Endpoints

| Method   | Endpoint            | Description                                              |
| -------- | ------------------- | -------------------------------------------------------- |
| `GET`    | `/api/clients`      | List clients with `search`, `status`, `category`, `sort`, `order`, `page`, `limit` |
| `GET`    | `/api/clients/:id`  | Retrieve a single client record by UUID                  |
| `POST`   | `/api/clients`      | Validate and create a new client (`201` or `409` on duplicate email) |
| `PUT`    | `/api/clients/:id`  | Validate and update an existing client                   |
| `DELETE` | `/api/clients/:id`  | Permanently delete a client record                       |
| `GET`    | `/api/stats`        | Retrieve live counts (`totalClients`, `activeClients`, `inactiveClients`, `prospectClients`, `recentlyAddedClients`) |
| `GET`    | `/api/health`       | Check active storage driver (`supabase` vs `demo-local`) |

---

## Supabase Integration Guide

When Supabase environment variables are absent, ClientHub runs in **Persistent Demo Mode** (storing records in `server/data/clients.json` so changes persist across refreshes without pretending to write to Supabase). To connect your own Supabase PostgreSQL database:

### 1. Create a Supabase Project & Run SQL Migrations
1. Sign in to [Supabase](https://supabase.com) and create a new project.
2. Open **SQL Editor** in the Supabase dashboard.
3. Paste and run the contents of `supabase/schema.sql`.
4. Paste and run the contents of `supabase/seed.sql` to populate 18 fictional clients.

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and populate your project keys from **Project Settings -> API**:

```env
SUPABASE_URL="https://your-project-ref.supabase.co"
NEXT_PUBLIC_SUPABASE_URL="https://your-project-ref.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

> **Security Note:** Never expose `SUPABASE_SERVICE_ROLE_KEY` in client code or `VITE_` / `NEXT_PUBLIC_` variables.

### 3. Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Check **Settings** in the sidebar to verify that the storage driver reports **Supabase PostgreSQL Connected**.

---

## GitHub & Vercel Deployment Instructions

### Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: ClientHub full-stack client directory"
git branch -M main
git remote add origin https://github.com/<your-username>/clienthub-directory.git
git push -u origin main
```

### Deploy to Vercel
This repository includes `vercel.json` and `api/index.ts` configured out-of-the-box for Vercel's static Vite frontend (`dist/`) and Node.js Serverless Express API (`/api/*`):

1. Import your GitHub repository in [Vercel](https://vercel.com).
2. Vercel will automatically detect `vercel.json` (`buildCommand: "npm run build"`, `outputDirectory: "dist"`).
3. Add these environment variables in **Vercel Project Settings -> Environment Variables**:
   - `SUPABASE_URL` (your Supabase project URL)
   - `SUPABASE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY` (your Supabase secret / service-role key, kept strictly server-side)
   - `NEXT_PUBLIC_SUPABASE_URL` (optional reference URL)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (optional anon/publishable key)
4. Trigger **Deploy** (or push to `main`). All `/api/*` endpoints run via `api/index.ts`, and SPA client routes (`/clients`, `/clients/new`, `/clients/:id`, `/settings`) rewrite cleanly to `index.html`.
5. Note: If you deploy to Vercel without Supabase credentials configured, the serverless API falls back to temporary `/tmp` demo storage—configure Supabase for permanent cloud persistence.
