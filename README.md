# ClientHub

**ClientHub** is a full-stack Client Directory and CRM management application built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Express**, **Zod**, and **Supabase PostgreSQL**. It provides complete client lifecycle management (CRUD), multi-field search, status and category filtering, sorting, server-side pagination, live dashboard metrics, and dual-mode persistence that works out of the box locally or in production on Vercel + Supabase.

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
