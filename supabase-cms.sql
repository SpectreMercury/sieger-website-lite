-- Sieger Content Studio database setup
-- Run this file once in Supabase > SQL Editor.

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

create table if not exists public.cms_editors (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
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

alter table public.site_content enable row level security;
alter table public.posts enable row level security;
alter table public.cms_editors enable row level security;
alter table public.cms_settings enable row level security;
alter table public.content_translations enable row level security;

grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;
grant select on public.posts to anon, authenticated;
grant insert, update on public.posts to authenticated;
grant select on public.cms_editors to authenticated;
grant select, insert, update on public.cms_settings to authenticated;
grant select on public.content_translations to anon, authenticated;
grant insert, update on public.content_translations to authenticated;

drop policy if exists "Editors can read their own role" on public.cms_editors;
create policy "Editors can read their own role"
  on public.cms_editors for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Editors can read CMS settings" on public.cms_settings;
create policy "Editors can read CMS settings"
  on public.cms_settings for select
  to authenticated
  using (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ));

drop policy if exists "Editors can create CMS settings" on public.cms_settings;
create policy "Editors can create CMS settings"
  on public.cms_settings for insert
  to authenticated
  with check (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ));

drop policy if exists "Editors can update CMS settings" on public.cms_settings;
create policy "Editors can update CMS settings"
  on public.cms_settings for update
  to authenticated
  using (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ));

drop policy if exists "Public can read content translations" on public.content_translations;
create policy "Public can read content translations"
  on public.content_translations for select
  to anon, authenticated
  using (true);

drop policy if exists "Editors can create content translations" on public.content_translations;
create policy "Editors can create content translations"
  on public.content_translations for insert
  to authenticated
  with check (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ));

drop policy if exists "Editors can update content translations" on public.content_translations;
create policy "Editors can update content translations"
  on public.content_translations for update
  to authenticated
  using (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ));

drop policy if exists "Public can read site content" on public.site_content;
create policy "Public can read site content"
  on public.site_content for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated editors can create site content" on public.site_content;
create policy "Authenticated editors can create site content"
  on public.site_content for insert
  to authenticated
  with check (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ));

drop policy if exists "Authenticated editors can update site content" on public.site_content;
create policy "Authenticated editors can update site content"
  on public.site_content for update
  to authenticated
  using (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ));

drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts"
  on public.posts for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Authenticated editors can read posts" on public.posts;
create policy "Authenticated editors can read posts"
  on public.posts for select
  to authenticated
  using (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ));

drop policy if exists "Authenticated editors can create posts" on public.posts;
create policy "Authenticated editors can create posts"
  on public.posts for insert
  to authenticated
  with check (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ));

drop policy if exists "Authenticated editors can update posts" on public.posts;
create policy "Authenticated editors can update posts"
  on public.posts for update
  to authenticated
  using (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.cms_editors where user_id = (select auth.uid())
  ));

insert into public.site_content (id, content)
values ('primary', '{}'::jsonb)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'blog-media',
  'blog-media',
  true,
  6291456,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "CMS editors can upload blog media" on storage.objects;
create policy "CMS editors can upload blog media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'blog-media'
    and exists (
      select 1 from public.cms_editors where user_id = (select auth.uid())
    )
  );

drop policy if exists "CMS editors can read blog media metadata" on storage.objects;
create policy "CMS editors can read blog media metadata"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'blog-media'
    and exists (
      select 1 from public.cms_editors where user_id = (select auth.uid())
    )
  );

drop policy if exists "CMS editors can update blog media" on storage.objects;
create policy "CMS editors can update blog media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'blog-media'
    and exists (
      select 1 from public.cms_editors where user_id = (select auth.uid())
    )
  )
  with check (
    bucket_id = 'blog-media'
    and exists (
      select 1 from public.cms_editors where user_id = (select auth.uid())
    )
  );

drop policy if exists "CMS editors can delete blog media" on storage.objects;
create policy "CMS editors can delete blog media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'blog-media'
    and exists (
      select 1 from public.cms_editors where user_id = (select auth.uid())
    )
  );

-- After creating a user in Authentication > Users, authorize that user as an editor:
-- insert into public.cms_editors (user_id)
-- select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
