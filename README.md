# ClientHub

**ClientHub** is a full-stack Client Directory and CRM management application built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Express**, **Zod**, and **Supabase PostgreSQL**. It provides complete client lifecycle management (CRUD), multi-field search, status and category filtering, sorting, server-side pagination, live dashboard metrics, and dual-mode persistence that works out of the box locally or in production on Vercel + Supabase.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local Development](#local-development)
- [Environment Variables](#environment-variables)
- [Supabase Database Setup](#supabase-database-setup)
- [REST API Reference](#rest-api-reference)
- [Available Scripts](#available-scripts)
- [Deployment (GitHub & Vercel)](#deployment-github--vercel)
- [Security Notes](#security-notes)
- [Troubleshooting](#troubleshooting)

---

## Key Features

- **Live Dashboard Metrics**: Real-time counts for Total Clients, Active Clients, Inactive Clients, Prospects, and Recently Added records (last 7 days).
- **Complete Client CRUD**:
  - **Create**: Validated onboarding form with required and optional fields, form reset, and server-side duplicate email detection (`409 Conflict`).
  - **Read**: Paginated directory table with responsive mobile card view and a dedicated client detail page (`/clients/:id`) featuring one-click email copy and timeline metadata.
  - **Update**: Pre-populated edit form (`/clients/:id/edit`) with inline field-level error binding and automatic `updated_at` timestamps.
  - **Delete**: Confirmation modal preventing accidental removal with instant metric recalculation.
- **Unified Search, Filtering & Sorting**:
  - Debounced search across first name, last name, full name, email, company name, and phone number.
  - Combined filtering by status (`Active`, `Inactive`, `Prospect`) and category (`Individual`, `Startup`, `Small Business`, `Enterprise`, `Other`).
  - Multi-column sorting (`created_at`, `first_name`, `company_name`, `category`, `status`) and pagination.
- **Dual-Mode Storage**:
  - Connects automatically to **Supabase PostgreSQL** when credentials are present.
  - Falls back cleanly to persistent local JSON storage (`server/data/clients.json` locally, or `/tmp/clienthub-data` on serverless) when Supabase variables are unset, with transparent status reporting in `/api/health` and **Settings**.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React |
| **Validation** | Zod v4 (shared schemas across client forms and Express routes) |
| **Backend API** | Node.js, Express 4 (`server.ts` for local/container, `api/index.ts` for Vercel Serverless) |
| **Database** | Supabase PostgreSQL (`@supabase/supabase-js`) |
| **Deployment** | Vercel (Static SPA + Node.js Serverless Functions) |

---

## Architecture

```text
Browser (React SPA + Client Zod Validation)
   │
   │  fetch('/api/*')
   ▼
Express API Layer
   ├── Local / Node Server: server.ts (Express + Vite dev middleware / dist static)
   └── Vercel Serverless:   api/index.ts (rewritten via vercel.json)
   │
   │  Server Zod Validation + PostgREST Query Sanitization
   ▼
Storage Adapter (server/db.ts)
   ├── Supabase PostgreSQL (when SUPABASE_URL + SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY are set)
   └── Demo JSON Store     (18 seeded fictional clients; local disk or /tmp on Vercel)
```

---

## Project Structure

```text
├── api/
│   └── index.ts                   # Vercel Serverless Express entry point
├── docs/
│   └── ClientHub_Presentation.md  # 14-slide project architecture & walkthrough outline
├── server/
│   ├── db.ts                      # Dual-mode database adapter (Supabase / demo fallback)
│   ├── seedData.ts                # 18 synthetic fictional clients for initial demo seeding
│   └── routes/
│       └── clients.ts             # Express REST API router (/clients, /stats, /health)
├── src/
│   ├── components/
│   │   ├── clients/               # ClientDirectoryTable, ClientDetailView, DeleteClientModal
│   │   ├── dashboard/             # StatsCards
│   │   ├── forms/                 # Reusable Create/Edit ClientForm
│   │   ├── layout/                # Sidebar (with mobile drawer) & TopHeader
│   │   ├── settings/              # Workspace storage mode & demo reset view
│   │   └── ui/                    # Toast provider, loading skeletons, 404 & error banners
│   ├── lib/
│   │   ├── api.ts                 # Typed REST client & structured ApiError
│   │   ├── utils.ts               # Formatting, initials, and status helpers
│   │   └── validations.ts         # Shared Zod schemas & safe URL normalizer
│   ├── types/
│   │   └── client.ts              # Client domain interfaces, enums, and API contracts
│   ├── App.tsx                    # History-API router & application state
│   ├── index.css                  # Tailwind CSS v4 theme configuration
│   └── main.tsx                   # React root mount
├── supabase/
│   ├── schema.sql                 # PostgreSQL table, constraints, indexes, trigger & RLS
│   └── seed.sql                   # 18 fictional client seed rows
├── .env.example                   # Environment variable template
├── package.json
├── server.ts                      # Local Express + Vite dev/prod server (port 3000)
├── tsconfig.json
├── vercel.json                    # Vercel build & SPA/API rewrite configuration
└── vite.config.ts
```

---

## Prerequisites

- **Node.js** `>= 20.x`
- **npm** (or **bun**)
- A **Supabase** project (optional for local demo mode; required for production persistence)

---

## Local Development

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>
   npm install
   ```

2. **Configure environment variables (optional for demo mode):**
   ```bash
   cp .env.example .env
   ```
   Leave Supabase variables blank to run immediately with local persistent demo storage (`server/data/clients.json`), or populate them to connect directly to Supabase.

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   The application and API server will start on `http://localhost:3000`.

---

## Environment Variables

| Variable | Required | Scope | Description |
| --- | --- | --- | --- |
| `SUPABASE_URL` | For Supabase | Server | Supabase Project URL (`https://<ref>.supabase.co`). Also falls back to `NEXT_PUBLIC_SUPABASE_URL` or `VITE_SUPABASE_URL`. |
| `SUPABASE_SECRET_KEY` | For Supabase | **Server only** | Supabase secret API key (`sb_secret_...`). Accepted interchangeably with `SUPABASE_SERVICE_ROLE_KEY`. |
| `SUPABASE_SERVICE_ROLE_KEY` | For Supabase | **Server only** | Legacy Supabase `service_role` secret key (used if `SUPABASE_SECRET_KEY` is not set). |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Client/Server | Optional public URL reference for Next.js/Vercel conventions. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | Client | Optional publishable/anon key (not required by server routes). |
| `PORT` | Optional | Server | Server port for `server.ts` (defaults to `3000`). |

> **Never expose `SUPABASE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in client-side code or `VITE_` / `NEXT_PUBLIC_` variables.**

---

## Supabase Database Setup

1. Sign in to [Supabase](https://supabase.com/dashboard) and open your project.
2. Navigate to **SQL Editor -> New query**.
3. Run the full contents of [`supabase/schema.sql`](supabase/schema.sql) to provision:
   - `public.clients` table with `UUID` primary key (`gen_random_uuid()`).
   - Case-insensitive unique email index (`clients_email_lower_unique_idx`).
   - `CHECK` constraints for `category` and `status`.
   - Indexes on `status`, `category`, `company_name`, `(last_name, first_name)`, and `created_at DESC`.
   - `trg_clients_updated_at` trigger to keep `updated_at` synchronized.
   - Row Level Security (RLS) policies.
4. *(Optional)* Run [`supabase/seed.sql`](supabase/seed.sql) in the SQL Editor to populate 18 realistic fictional client records.
5. View and manage stored rows anytime under **Supabase Dashboard -> Table Editor -> `public` -> `clients`**.

---

## REST API Reference

| Method | Endpoint | Query / Body | Description & Status Codes |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Returns server health, `storageMode` (`supabase` \| `demo-local`), `isVercelEphemeral`, and boolean env flags (`hasSupabaseUrl`, `hasSupabaseKey`). |
| `GET` | `/api/stats` | — | Returns live counts (`totalClients`, `activeClients`, `inactiveClients`, `prospectClients`, `recentlyAddedClients`, `categoryBreakdown`). |
| `GET` | `/api/clients` | `search`, `status`, `category`, `sort`, `order`, `page`, `limit` | Returns paginated, filtered, sorted client records (`200`). |
| `GET` | `/api/clients/:id` | UUID `:id` | Returns a single client (`200`), invalid UUID (`400`), or missing record (`404`). |
| `POST` | `/api/clients` | JSON client payload | Validates input and creates a client (`201`), validation errors (`400`), or duplicate email (`409`). |
| `PUT` | `/api/clients/:id` | UUID `:id`, JSON payload | Validates input and updates client (`200`), validation errors (`400`), missing (`404`), or duplicate email (`409`). |
| `DELETE` | `/api/clients/:id` | UUID `:id` | Permanently deletes a client (`200`) or missing record (`404`). |
| `POST` | `/api/demo/reset` | — | Restores the 18 sample records in demo mode (`400` when connected to Supabase). |

---

## Available Scripts

```bash
npm run dev      # Start Express + Vite dev server on port 3000
npm run build    # Build production frontend assets into dist/
npm run start    # Run production Express server serving dist/ and /api/*
npm run lint     # Run TypeScript typechecking (tsc --noEmit)
npm run clean    # Remove build artifacts (dist/, server.js)
```

---

## Deployment (GitHub & Vercel)

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "feat: ClientHub full-stack client directory"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 2. Deploy to Vercel
This repository includes [`vercel.json`](vercel.json) and [`api/index.ts`](api/index.ts) pre-configured for Vercel:
- `buildCommand`: `npm run build`
- `outputDirectory`: `dist`
- Rewrites `/api/*` requests to `api/index.ts` and client SPA routes to `/index.html`.

Steps:
1. Import your GitHub repository in [Vercel](https://vercel.com/new).
2. Open **Project Settings -> Environment Variables** and add:
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`)
   Ensure **Production** and **Preview** are selected.
3. Click **Deploy** (if adding variables after an initial deploy, go to **Deployments -> `...` -> Redeploy** and uncheck **Use existing Build Cache**).
4. Verify deployment by opening `https://<your-domain>.vercel.app/api/health` and confirming `"storageMode": "supabase"`.

---

## Security Notes

- **Server-Side Secret Isolation**: All Supabase database calls execute inside Express (`server/db.ts`) using `SUPABASE_SECRET_KEY` / `SUPABASE_SERVICE_ROLE_KEY`. Browser bundles never receive database credentials.
- **Schema & Input Validation**: Both client forms and API routes validate payloads through a shared Zod schema (`src/lib/validations.ts`).
- **Query & URL Safety**: Search terms are sanitized before constructing PostgREST `.or()` filters, and client website URLs are restricted to `http:` and `https:` protocols.
- **Security Headers**: Express sets `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`.

---

## Troubleshooting

- **`/api/health` shows `"storageMode": "demo-local"` on Vercel**:
  Confirm `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`) are saved for the target environment in Vercel **Project Settings -> Environment Variables**, then trigger a **Redeploy** with build cache disabled.
- **Dashboard shows `"Unable to retrieve client directory"` after connecting Supabase**:
  1. Verify [`supabase/schema.sql`](supabase/schema.sql) was executed in **Supabase -> SQL Editor** so `public.clients` exists.
  2. Verify you used the **Secret** (`sb_secret_...`) or **`service_role`** key—not the `sb_publishable_...` / `anon` key, which is blocked by Row Level Security without user auth.
  3. Inspect **Vercel -> Deployments -> Logs** for the exact PostgREST error on `/api/clients`.
