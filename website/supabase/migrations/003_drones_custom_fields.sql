-- IronPilot — v1.1: drones, custom fields, manual flight entry support
-- Run after 002_jobs_flights.sql

------------------------------------------------------------
-- Drones: a pilot's owned aircraft (Mavic, Mini, Air, etc.)
-- Picked from a dropdown when logging a flight.
------------------------------------------------------------
create table if not exists drones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,

  nickname text not null,                       -- "Mavic 3 Pro - Black", "Backup Mini"
  model text,                                   -- "DJI Mavic 3 Pro", "Autel EVO Nano+"
  manufacturer text,                            -- "DJI", "Autel", "Skydio", "Parrot"
  serial_number text,
  faa_registration text,                        -- FA followed by 9 chars
  faa_registration_expires date,
  remote_id_compliant boolean default true,

  weight_grams integer,
  max_speed_mph integer,
  max_altitude_ft integer,
  max_flight_minutes integer,

  notes text,
  is_default boolean not null default false,
  retired boolean not null default false,
  acquired_date date,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists drones_user_idx on drones (user_id);
create index if not exists drones_default_idx on drones (user_id, is_default) where is_default = true;

alter table drones enable row level security;

create policy "Users CRUD own drones"
  on drones for all using (auth.uid() = user_id);

-- Only one drone can be default per user
create unique index if not exists drones_one_default_per_user
  on drones (user_id)
  where is_default = true;

------------------------------------------------------------
-- Custom field definitions: user-created fields that render
-- on flight log forms, job forms, or drone forms.
-- Values are stored in the target table's `custom_data` JSONB.
------------------------------------------------------------
create table if not exists custom_field_definitions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,

  applies_to text not null check (applies_to in ('flight', 'job', 'drone')),
  name text not null,
  field_key text not null,                      -- Slug used as JSON key (e.g. "roof_pitch")
  field_type text not null check (field_type in (
    'text', 'longtext', 'number', 'select', 'multiselect', 'boolean', 'date', 'time'
  )),
  options jsonb,                                -- ["option1", "option2"] for select/multiselect
  unit text,                                    -- "ft", "mph", "°", "$" — appended to number fields
  placeholder text,
  help_text text,
  required boolean not null default false,
  position integer not null default 0,
  archived boolean not null default false,

  created_at timestamptz not null default now(),

  unique (user_id, applies_to, field_key)
);

create index if not exists cf_definitions_user_idx
  on custom_field_definitions (user_id, applies_to, position);

alter table custom_field_definitions enable row level security;

create policy "Users CRUD own custom fields"
  on custom_field_definitions for all using (auth.uid() = user_id);

------------------------------------------------------------
-- Extend flight_logs with drone link + custom field data
------------------------------------------------------------
alter table flight_logs
  add column if not exists drone_id uuid references drones(id) on delete set null,
  add column if not exists custom_data jsonb default '{}'::jsonb,
  add column if not exists voice_notes text,
  add column if not exists pilot_notes text;

create index if not exists flight_logs_drone_idx on flight_logs (drone_id);

-- Allow manual entry as a source type
alter table flight_logs drop constraint if exists flight_logs_source_type_check;
alter table flight_logs add constraint flight_logs_source_type_check
  check (source_type in ('manual_upload', 'manual_entry', 'dji_cloud', 'airdata_import'));

-- Make duration/started_at flexible for manual entries (might not have telemetry)
alter table flight_logs alter column started_at drop not null;

------------------------------------------------------------
-- Extend jobs with custom field data
------------------------------------------------------------
alter table jobs
  add column if not exists custom_data jsonb default '{}'::jsonb;

------------------------------------------------------------
-- Seed sensible defaults: every new pilot gets a starter set
-- of custom flight fields they can keep, edit, or delete.
------------------------------------------------------------
create or replace function seed_default_custom_fields()
returns trigger as $$
begin
  insert into custom_field_definitions (user_id, applies_to, name, field_key, field_type, position, help_text)
  values
    (new.id, 'flight', 'Job type', 'job_type', 'select', 0, 'Quick category tag for this flight'),
    (new.id, 'flight', 'Weather conditions', 'weather_conditions', 'select', 1, 'Beyond the METAR — what did it feel like?'),
    (new.id, 'flight', 'Pre-flight checklist completed', 'preflight_checklist', 'boolean', 2, 'Per §107.49'),
    (new.id, 'flight', 'Visual observer present', 'visual_observer', 'boolean', 3, 'Per §107.31 / §107.33');

  -- Set options for the select fields
  update custom_field_definitions
    set options = '["Inspection", "Real estate", "Mapping", "Event", "Recreational", "Training", "Other"]'::jsonb
    where user_id = new.id and field_key = 'job_type';

  update custom_field_definitions
    set options = '["Clear", "Partly cloudy", "Overcast", "Windy", "Hot", "Cold", "Dust/Haze"]'::jsonb
    where user_id = new.id and field_key = 'weather_conditions';

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists seed_custom_fields_on_profile_insert on profiles;
create trigger seed_custom_fields_on_profile_insert
  after insert on profiles
  for each row execute function seed_default_custom_fields();
