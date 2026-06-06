-- IronPilot — initial schema
-- Run this in your Supabase project SQL editor (https://app.supabase.com → SQL Editor)
-- Or use the Supabase CLI: supabase db push

create table if not exists waitlist (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  pilot_type text not null default 'indie' check (pilot_type in ('indie', 'enterprise')),
  founding_member boolean not null default false,
  member_number integer not null,
  created_at timestamptz not null default now(),
  notes text
);

-- Indexes for fast lookups
create index if not exists waitlist_email_idx on waitlist (email);
create index if not exists waitlist_founding_idx on waitlist (founding_member);
create index if not exists waitlist_created_idx on waitlist (created_at desc);

-- Row-level security: only the service role can read/write (we never expose this table to clients)
alter table waitlist enable row level security;

-- No policies = nothing is exposed to anon/authenticated users.
-- The API route uses the service role key which bypasses RLS.

-- Helpful comment
comment on table waitlist is 'IronPilot founding member + general waitlist signups';
comment on column waitlist.pilot_type is 'indie = solo Part 107 pilot; enterprise = fleet/team';
comment on column waitlist.founding_member is 'First 50 signups get founding member status — free forever';
