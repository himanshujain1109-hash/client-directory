# ClientHub — Client Directory Presentation Deck

Use this structured 14-slide outline to build your final PowerPoint presentation.

---

## Slide 1: Title Slide
- **Title**: ClientHub — Full-Stack Client Directory Management System
- **Subtitle**: FS-002 Individual Full-Stack Development Assessment
- **Tech Highlight**: React · TypeScript · Tailwind CSS · Express REST API · Zod · Supabase PostgreSQL

## Slide 2: Project Introduction
- Centralized CRM-style client directory designed for account teams and operations managers.
- Replaces fragmented spreadsheets with a searchable, validated, database-backed workspace.
- Operates exclusively with synthetic fictional data in a secure full-stack environment.

## Slide 3: Problem Statement
- Client contact and company records are often scattered across spreadsheets and ad-hoc notes.
- Lack of validation leads to duplicate emails, inconsistent phone formats, and missing fields.
- Teams lack instant visibility into active vs. inactive accounts and recent onboarding velocity.

## Slide 4: Project Objectives
- Build complete end-to-end CRUD operations (Create, Read, Update, Delete).
- Deliver fast multi-field search combined with Status & Category filtering and sorting.
- Enforce strict frontend and backend schema validation with duplicate-email protection.
- Persist records reliably in PostgreSQL with clean production deployment readiness.

## Slide 5: Technology Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons.
- **Validation**: Shared Zod schemas for client forms and API payloads.
- **Backend**: Node.js + Express REST API (`/api/clients`, `/api/stats`, `/api/health`).
- **Database**: Supabase PostgreSQL (`supabase/schema.sql` & `supabase/seed.sql`).
- **Tooling & Deployment**: Vite, Git/GitHub, Vercel / Cloud Run.

## Slide 6: System Architecture
```text
Browser (React SPA + Zod Form Validation)
   │  HTTPS JSON (fetch /api/*)
   ▼
Express Server (REST API + Server Zod Validation + Error Handler)
   │  Service Role Client (Server-Side Only)
   ▼
Supabase PostgreSQL (UUID PK, Unique Email Index, Triggers, RLS)
```
- **Fallback Demo Adapter**: Automatically uses local persistent JSON storage when Supabase env vars are unconfigured, with transparent status reporting in Settings.

## Slide 7: Database Design
- Table: `public.clients` (19 structured columns).
- `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`.
- Case-insensitive unique index on `lower(email)`.
- `CHECK` constraints on `category` and `status`.
- Performance indexes on `status`, `category`, `company_name`, `(last_name, first_name)`, and `created_at DESC`.
- Trigger `trg_clients_updated_at` automatically updates `updated_at` on every `UPDATE`.

## Slide 8: Application Features
- Fixed responsive sidebar (`Dashboard`, `All Clients`, `Add Client`, `Settings`) + mobile slide-out drawer.
- 4 live KPI cards: Total Clients, Active Clients, Inactive Clients, Recently Added (7 days).
- High-density Client Directory Table with initials avatars, tabular numbers, sorting, and pagination.
- Dedicated Client Detail page (`/clients/:id`) with click-to-copy email and safe external links.

## Slide 9: CRUD Implementation
- **Create (`POST /api/clients`)**: Validates required fields, checks duplicate email (`409`), returns `201`.
- **Read (`GET /api/clients`, `GET /api/clients/:id`)**: Server-side filtering, sorting, pagination, and `404` handling.
- **Update (`PUT /api/clients/:id`)**: Pre-populated edit form, preserves uniqueness, auto-refreshes `updated_at`.
- **Delete (`DELETE /api/clients/:id`)**: Confirmation modal prevents accidental deletion and updates KPIs immediately.

## Slide 10: Search and Filtering
- Single unified search query across `first_name`, `last_name`, full name, `email`, `company_name`, and `phone`.
- Segmented Status filters (`All`, `Active`, `Inactive`, `Prospect`) + Category selector + Sort controls.
- Live result counter and one-click **Clear Filters** empty state.

## Slide 11: Validation and Security
- Shared Zod schemas validate email format, phone characters, non-empty required strings, and allowed enums.
- Server-side `SUPABASE_SERVICE_ROLE_KEY` isolation—never sent to the browser.
- Safe URL protocol validation (`http:` / `https:`) prevents unsafe link injection.
- Row Level Security (RLS) policies defined in `supabase/schema.sql`.

## Slide 12: Testing Results
- Verified all 15 assessment scenarios:
  - Create/View/Edit/Delete client workflows & instant dashboard KPI updates.
  - Multi-field search + combined Status/Category filters.
  - Validation rejection on empty submit, malformed email, and duplicate email (`409`).
  - Browser refresh persistence and responsive mobile drawer layout.

## Slide 13: Deployment Process
1. Run `supabase/schema.sql` and `supabase/seed.sql` in Supabase SQL Editor.
2. Push source repository to GitHub (`main` branch).
3. Connect repository to Vercel and configure `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY`.
4. Verify production build (`npm run build`) and live database persistence.

## Slide 14: Conclusion
- Delivered a complete, responsive, production-ready Client Directory application.
- Clean modular codebase ready for immediate Supabase integration and cloud deployment.
- All functional, validation, security, and UX requirements verified end to end.
