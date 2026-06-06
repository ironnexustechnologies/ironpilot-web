-- IronPilot — jobs, flights, photos schema
-- Run after 001_initial.sql

------------------------------------------------------------
-- Profiles: extends Supabase auth.users with pilot info
------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  email text unique not null,
  full_name text,
  business_name text,
  part_107_cert_number text,
  part_107_cert_date date,
  founding_member boolean not null default false,
  pilot_type text default 'indie' check (pilot_type in ('indie', 'enterprise')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "Users read own profile"
  on profiles for select using (auth.uid() = id);

create policy "Users update own profile"
  on profiles for update using (auth.uid() = id);

-- Auto-create profile when a new user signs up
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, founding_member)
  values (
    new.id,
    new.email,
    -- Promote to founding member if they were on the waitlist
    exists(select 1 from public.waitlist where email = new.email and founding_member = true)
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

------------------------------------------------------------
-- Jobs: top-level work unit; contains flights + photos
------------------------------------------------------------
create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  client_name text,
  client_email text,
  site_address text,
  site_lat numeric(10, 7),
  site_lng numeric(10, 7),
  scope text check (scope in (
    'roof_inspection',
    'solar_inspection',
    'real_estate',
    'construction_progress',
    'insurance_claim',
    'agricultural',
    'mapping_survey',
    'event',
    'other'
  )),
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'completed', 'archived')),
  scheduled_at timestamptz,
  completed_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists jobs_user_id_idx on jobs (user_id);
create index if not exists jobs_status_idx on jobs (status);
create index if not exists jobs_scheduled_idx on jobs (scheduled_at desc);

alter table jobs enable row level security;

create policy "Users CRUD own jobs"
  on jobs for all using (auth.uid() = user_id);

------------------------------------------------------------
-- Flight logs: one per flight; parsed from DJI log files
------------------------------------------------------------
create table if not exists flight_logs (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references jobs(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,

  -- Source
  source_type text not null check (source_type in ('manual_upload', 'dji_cloud', 'airdata_import')),
  source_filename text,

  -- Aircraft
  drone_model text,
  drone_serial text,
  drone_registration text,

  -- Flight summary
  started_at timestamptz not null,
  ended_at timestamptz,
  duration_seconds integer,
  max_altitude_agl_ft numeric(8, 2),
  max_altitude_msl_ft numeric(8, 2),
  max_distance_ft numeric(10, 2),
  max_groundspeed_mph numeric(6, 2),
  total_distance_ft numeric(12, 2),

  -- Location + airspace
  takeoff_lat numeric(10, 7),
  takeoff_lng numeric(10, 7),
  airspace_class text check (airspace_class in ('B', 'C', 'D', 'E', 'G', 'SFC')),
  controlling_facility text,
  laanc_authorization_id text,

  -- Weather snapshot (auto-fetched at flight start)
  weather_metar text,
  weather_visibility_sm numeric(4, 2),
  weather_ceiling_ft integer,
  weather_wind_dir integer,
  weather_wind_speed_kt integer,
  weather_wind_gust_kt integer,
  weather_temp_c numeric(4, 1),

  -- Compliance flags
  flight_within_vlos boolean,
  flight_during_daylight boolean,
  pre_flight_checklist_completed boolean default false,
  pre_flight_checklist_data jsonb,
  anomalies jsonb,

  -- Raw + parsed data
  raw_log_url text,
  parsed_telemetry jsonb,

  created_at timestamptz not null default now()
);

create index if not exists flight_logs_user_idx on flight_logs (user_id);
create index if not exists flight_logs_job_idx on flight_logs (job_id);
create index if not exists flight_logs_started_idx on flight_logs (started_at desc);

alter table flight_logs enable row level security;

create policy "Users CRUD own flights"
  on flight_logs for all using (auth.uid() = user_id);

------------------------------------------------------------
-- Photos: attached to jobs and optionally to specific flights
------------------------------------------------------------
create table if not exists photos (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references jobs(id) on delete cascade,
  flight_log_id uuid references flight_logs(id) on delete set null,
  user_id uuid not null references profiles(id) on delete cascade,

  storage_path text not null,
  thumbnail_path text,
  filename text not null,
  mime_type text,
  size_bytes bigint,
  width integer,
  height integer,

  -- GPS from EXIF
  captured_at timestamptz,
  captured_lat numeric(10, 7),
  captured_lng numeric(10, 7),
  captured_altitude_ft numeric(8, 2),

  -- Pilot-set
  deliverable boolean default true,
  annotation_data jsonb,
  notes text,

  -- AI analysis (future)
  ai_tags text[],
  ai_findings jsonb,

  created_at timestamptz not null default now()
);

create index if not exists photos_job_idx on photos (job_id);
create index if not exists photos_user_idx on photos (user_id);

alter table photos enable row level security;

create policy "Users CRUD own photos"
  on photos for all using (auth.uid() = user_id);

------------------------------------------------------------
-- Reports: generated PDF deliverables
------------------------------------------------------------
create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,

  storage_path text not null,
  version integer not null default 1,
  status text not null default 'draft' check (status in ('draft', 'final', 'sent')),

  client_email text,
  sent_at timestamptz,
  sent_via text check (sent_via in ('email', 'share', 'google_drive', 'manual')),

  generated_at timestamptz not null default now()
);

create index if not exists reports_job_idx on reports (job_id);
create index if not exists reports_user_idx on reports (user_id);

alter table reports enable row level security;

create policy "Users CRUD own reports"
  on reports for all using (auth.uid() = user_id);

------------------------------------------------------------
-- Storage bucket for flight logs + photos + reports
-- Run these as separate commands in the Supabase Storage panel:
------------------------------------------------------------
-- 1. Create bucket "flight-logs" (private)
-- 2. Create bucket "photos" (private)
-- 3. Create bucket "reports" (private)
-- Storage RLS policies are set in the Supabase dashboard.
