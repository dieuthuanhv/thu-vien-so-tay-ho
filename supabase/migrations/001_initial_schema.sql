-- Thư viện số Trường Tiểu học Tây Hồ
-- Run in Supabase SQL Editor. No student personal data is stored in this schema.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'viewer' check (role in ('admin','editor','viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text,
  publisher text,
  publication_year integer,
  isbn text,
  category text,
  grade text,
  subject text,
  description text,
  cover_url text,
  shelf_location text,
  inventory_code text,
  availability text not null default 'unknown' check (availability in ('available','on_loan','reference_only','unknown')),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  body text,
  cover_url text,
  category text,
  published_at timestamptz,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  video_url text not null,
  thumbnail_url text,
  category text,
  published_at timestamptz,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  url text not null,
  provider text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  icon text,
  start_date date,
  end_date date,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.library_locations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  address text,
  contact_note text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles','books','posts','videos','resources','activities','library_locations'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

create or replace function public.current_user_role()
returns text
language sql stable security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.posts enable row level security;
alter table public.videos enable row level security;
alter table public.resources enable row level security;
alter table public.activities enable row level security;
alter table public.library_locations enable row level security;

-- Public visitors can read published content only.
drop policy if exists "public read published books" on public.books;
create policy "public read published books" on public.books for select using (is_published = true);
drop policy if exists "public read published posts" on public.posts;
create policy "public read published posts" on public.posts for select using (is_published = true);
drop policy if exists "public read published videos" on public.videos;
create policy "public read published videos" on public.videos for select using (is_published = true);
drop policy if exists "public read published resources" on public.resources;
create policy "public read published resources" on public.resources for select using (is_published = true);
drop policy if exists "public read published activities" on public.activities;
create policy "public read published activities" on public.activities for select using (is_published = true);
drop policy if exists "public read published locations" on public.library_locations;
create policy "public read published locations" on public.library_locations for select using (is_published = true);

-- Editors and admins can manage content. Viewer accounts cannot write.
do $$
declare t text;
begin
  foreach t in array array['books','posts','videos','resources','activities','library_locations'] loop
    execute format('drop policy if exists "edit content %1$s" on public.%1$I', t);
    execute format('create policy "edit content %1$s" on public.%1$I for all to authenticated using (public.current_user_role() in (''admin'',''editor'')) with check (public.current_user_role() in (''admin'',''editor''))', t);
  end loop;
end $$;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using (id = auth.uid() or public.current_user_role() = 'admin');
drop policy if exists "admin manage profiles" on public.profiles;
create policy "admin manage profiles" on public.profiles for all to authenticated using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');

-- Add authenticated users to profiles manually after creating them in Supabase Auth.
-- Promote the first administrator by running a controlled SQL statement in the dashboard:
-- insert into public.profiles (id, display_name, role)
-- select id, 'Quản trị thư viện', 'admin' from auth.users where email = 'ADMIN_EMAIL';
--
-- Realtime: enable publication for content tables so published changes appear without rebuilding the site.
do $$
declare t text;
begin
  foreach t in array array['books','posts','videos','resources','activities','library_locations'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;
