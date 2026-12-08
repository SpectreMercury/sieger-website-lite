-- PostgreSQL schema for Neon. No Supabase-specific roles or schemas.
create table if not exists public.site_content (
  id text primary key,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.posts (
  slug text primary key,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.cms_users (
  id uuid primary key,
  email text not null unique check (email = lower(email)),
  password_hash text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.cms_sessions (
  token_hash text primary key,
  user_id uuid not null references public.cms_users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists cms_sessions_expiry on public.cms_sessions(expires_at);
create table if not exists public.cms_login_attempts (
  key_hash text primary key,
  attempts integer not null default 0,
  expires_at timestamptz not null
);
create table if not exists public.cms_settings (
  id text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.content_translations (
  scope text not null check (scope in ('site', 'post')),
  content_id text not null,
  language text not null check (language in ('zh', 'zh-Hant', 'ja', 'ar')),
  translations jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (scope, content_id, language)
);
insert into public.site_content (id, content) values ('primary', '{}'::jsonb)
on conflict (id) do nothing;
create table if not exists public.contact_submissions (
  id uuid primary key,
  first_name text not null,
  last_name text not null,
  email text not null,
  company text not null,
  topic text not null,
  message text not null,
  ip_hash text not null,
  email_status text not null default 'pending',
  created_at timestamptz not null default now()
);
create index if not exists contact_submissions_rate on public.contact_submissions(ip_hash, created_at);
