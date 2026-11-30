-- AjiX Technologies: private records (Sprint 34).
-- Run once in the Supabase SQL editor (SQL Editor > New query > Run).
-- Safe to re-run.
--
-- Privacy model: row level security is ENABLED with NO policies, so the
-- public (anon) and signed-in (authenticated) roles can read or write
-- nothing. Only the website server, using the secret key, can access these
-- tables and the resumes bucket.

create table if not exists public.leads (
  id text primary key,
  reference text not null unique,
  intent text not null check (intent in ('quote', 'product', 'general', 'partnership')),
  locale text not null check (locale in ('en', 'ar')),
  status text not null default 'new',
  contact jsonb not null,
  details jsonb not null default '{}'::jsonb,
  message text not null,
  consent jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.applications (
  id text primary key,
  reference text not null unique,
  test boolean not null default false,
  job_slug text not null,
  job_title text not null,
  locale text not null check (locale in ('en', 'ar')),
  status text not null default 'received',
  applicant jsonb not null,
  consent jsonb not null,
  resume jsonb not null,
  created_at timestamptz not null default now(),
  delete_after timestamptz not null
);

create index if not exists applications_delete_after_idx
  on public.applications (delete_after);

create table if not exists public.email_outbox (
  id text primary key,
  kind text not null check (
    kind in (
      'leadNotification',
      'leadAcknowledgement',
      'applicationNotification',
      'applicationAcknowledgement'
    )
  ),
  record_type text not null check (record_type in ('lead', 'application')),
  record_id text not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed')),
  attempts integer not null default 0,
  last_error text,
  provider_id text,
  message jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists email_outbox_pending_idx
  on public.email_outbox (status, created_at);
create index if not exists email_outbox_record_idx
  on public.email_outbox (record_id);

alter table public.leads enable row level security;
alter table public.applications enable row level security;
alter table public.email_outbox enable row level security;

revoke all on table public.leads, public.applications, public.email_outbox
  from anon, authenticated;

-- Private resume bucket: PDF only, 5 MB max, never public.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;