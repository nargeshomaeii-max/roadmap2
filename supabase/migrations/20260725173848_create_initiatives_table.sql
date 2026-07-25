/*
# Create initiatives table for technology roadmap

## Purpose
A single-tenant technology roadmap dashboard. Each row is a technology
initiative (a project / work item) tracked across a timeline. No sign-in
screen, so data is intentionally shared and writable via the anon key.

## New Tables
- `initiatives`
  - `id` (uuid, primary key)
  - `title` (text, not null) — initiative name
  - `description` (text) — longer description
  - `category` (text, not null) — one of: infrastructure, data, ai, security, platform, application
  - `status` (text, not null) — one of: exploring, planning, in_progress, on_hold, completed
  - `priority` (text, not null) — one of: low, medium, high, critical
  - `owner` (text, not null) — person responsible
  - `start_date` (date, not null) — planned start
  - `end_date` (date, not null) — planned end (>= start_date)
  - `progress` (int, default 0, 0..100) — completion percentage
  - `tags` (text[]) — optional free-form tags
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())

## Security
- RLS enabled on `initiatives`.
- No auth screen -> anon + authenticated CRUD because the data is shared.
- `USING (true)` is intentional and documented here: this is a shared
  single-tenant roadmap with no per-user ownership concept.

## Constraints
- `initiatives_status_check` — status values
- `initiatives_category_check` — category values
- `initiatives_priority_check` — priority values
- `initiatives_progress_check` — progress between 0 and 100
- `initiatives_dates_check` — end_date >= start_date

## Indexes
- `initiatives_status_idx` on status (filtering)
- `initiatives_category_idx` on category (filtering)
- `initiatives_start_date_idx` on start_date (timeline sorting)

## Trigger
- `initiatives_set_updated_at` — keeps `updated_at` in sync on UPDATE.
*/

CREATE TABLE IF NOT EXISTS initiatives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'platform'
    CHECK (category IN ('infrastructure','data','ai','security','platform','application')),
  status text NOT NULL DEFAULT 'exploring'
    CHECK (status IN ('exploring','planning','in_progress','on_hold','completed')),
  priority text NOT NULL DEFAULT 'medium'
    CHECK (priority IN ('low','medium','high','critical')),
  owner text NOT NULL DEFAULT 'تعیین نشده',
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  end_date date NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '90 days'),
  progress int NOT NULL DEFAULT 0
    CHECK (progress >= 0 AND progress <= 100),
  tags text[] DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT initiatives_dates_check CHECK (end_date >= start_date)
);

ALTER TABLE initiatives ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_initiatives" ON initiatives;
CREATE POLICY "anon_select_initiatives"
  ON initiatives FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_initiatives" ON initiatives;
CREATE POLICY "anon_insert_initiatives"
  ON initiatives FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_initiatives" ON initiatives;
CREATE POLICY "anon_update_initiatives"
  ON initiatives FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_initiatives" ON initiatives;
CREATE POLICY "anon_delete_initiatives"
  ON initiatives FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS initiatives_status_idx ON initiatives (status);
CREATE INDEX IF NOT EXISTS initiatives_category_idx ON initiatives (category);
CREATE INDEX IF NOT EXISTS initiatives_start_date_idx ON initiatives (start_date);

-- keep updated_at fresh on UPDATE
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS initiatives_set_updated_at ON initiatives;
CREATE TRIGGER initiatives_set_updated_at
  BEFORE UPDATE ON initiatives
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();