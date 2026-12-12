-- Signet User Profiles Schema & Row Level Security (RLS)
-- Stores permanent user profiles linked 1:1 with Supabase Auth (auth.users).

create schema if not exists private;
revoke all on schema private from public;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  bio text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint profiles_full_name_length check (char_length(btrim(full_name)) between 2 and 80),
  constraint profiles_bio_length check (char_length(bio) <= 280)
);

create index if not exists profiles_email_idx
  on public.profiles (lower(email));

-- Enable Row Level Security
alter table public.profiles enable row level security;

-- Restrict table privileges explicitly (no anonymous access)
revoke all on table public.profiles from public;
revoke all on table public.profiles from anon;
grant usage on schema public to authenticated;
grant select, insert, update on table public.profiles to authenticated;

-- RLS Policies: each authenticated user can read and manage only their own row
create policy "Authenticated users can select own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) is not null and (select auth.uid()) = id);

create policy "Authenticated users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) is not null and (select auth.uid()) = id);

create policy "Authenticated users can update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) is not null and (select auth.uid()) = id)
  with check ((select auth.uid()) is not null and (select auth.uid()) = id);

-- Keep updated_at current automatically (non-exposed private schema)
create or replace function private.handle_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

revoke all on function private.handle_updated_at() from public, anon, authenticated;

create trigger on_profiles_updated
  before update on public.profiles
  for each row
  execute function private.handle_updated_at();

-- Automatically provision a profile row whenever a user registers via Supabase Auth
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  derived_name text;
begin
  derived_name := btrim(coalesce(new.raw_user_meta_data ->> 'full_name', ''));

  if char_length(derived_name) < 2 then
    derived_name := btrim(split_part(coalesce(new.email, 'User'), '@', 1));
  end if;

  if char_length(derived_name) < 2 then
    derived_name := 'Member';
  end if;

  if char_length(derived_name) > 80 then
    derived_name := left(derived_name, 80);
  end if;

  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    derived_name,
    coalesce(new.email, '')
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        email = excluded.email;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated, service_role;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function private.handle_new_user();

-- Keep profile email synchronized if user email changes in auth.users
create or replace function private.handle_user_email_updated()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles
    set email = coalesce(new.email, '')
    where id = new.id;
  end if;
  return new;
end;
$$;

revoke all on function private.handle_user_email_updated() from public, anon, authenticated, service_role;

create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row
  execute function private.handle_user_email_updated();
