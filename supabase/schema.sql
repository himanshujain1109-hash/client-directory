-- ClientHub — Supabase PostgreSQL Schema
-- Run this script in the Supabase SQL Editor to provision the clients table,
-- constraints, indexes, automatic updated_at trigger, and RLS policies.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name VARCHAR(100) NOT NULL CHECK (char_length(trim(first_name)) > 0),
  last_name VARCHAR(100) NOT NULL CHECK (char_length(trim(last_name)) > 0),
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(40) NOT NULL CHECK (char_length(trim(phone)) > 0),
  company_name VARCHAR(150) NOT NULL CHECK (char_length(trim(company_name)) > 0),
  job_title VARCHAR(120),
  industry VARCHAR(120),
  website TEXT,
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100),
  postal_code VARCHAR(30),
  category VARCHAR(40) NOT NULL DEFAULT 'Small Business'
    CHECK (category IN ('Individual', 'Startup', 'Small Business', 'Enterprise', 'Other')),
  status VARCHAR(30) NOT NULL DEFAULT 'Active'
    CHECK (status IN ('Active', 'Inactive', 'Prospect')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Case-insensitive unique email index to prevent duplicate emails regardless of casing
CREATE UNIQUE INDEX IF NOT EXISTS clients_email_lower_unique_idx
  ON public.clients (lower(email));

-- Indexes for fast search, filtering, and sorting
CREATE INDEX IF NOT EXISTS clients_status_idx ON public.clients (status);
CREATE INDEX IF NOT EXISTS clients_category_idx ON public.clients (category);
CREATE INDEX IF NOT EXISTS clients_company_name_idx ON public.clients (company_name);
CREATE INDEX IF NOT EXISTS clients_name_idx ON public.clients (last_name, first_name);
CREATE INDEX IF NOT EXISTS clients_created_at_idx ON public.clients (created_at DESC);

-- Automatic updated_at trigger
CREATE OR REPLACE FUNCTION public.set_clients_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_clients_updated_at ON public.clients;
CREATE TRIGGER trg_clients_updated_at
  BEFORE UPDATE ON public.clients
  FOR EACH ROW
  EXECUTE FUNCTION public.set_clients_updated_at();

-- Row Level Security (RLS)
-- Server routes authenticate with SUPABASE_SERVICE_ROLE_KEY (never exposed to the client).
-- When using Supabase Auth with Admin/Viewer roles, replace or extend these policies
-- to inspect auth.jwt() -> 'app_metadata' ->> 'role'.
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated read access" ON public.clients;
CREATE POLICY "Allow authenticated read access"
  ON public.clients
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow admin full access" ON public.clients;
CREATE POLICY "Allow admin full access"
  ON public.clients
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
