-- Century Pharma Pvt Ltd Auth, Profiles, and Admin-Assigned RBAC Policies

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role_id text not null default 'field_executive' check (role_id in ('commercial_director', 'regional_manager', 'field_executive', 'quality_regulatory')),
  role_title text not null default 'Key Account Executive',
  region text not null default 'India West',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.team_members
  add column if not exists email text,
  add column if not exists user_id uuid references public.profiles(id) on delete set null;

create unique index if not exists team_members_email_idx on public.team_members (lower(email)) where email is not null;
create index if not exists team_members_user_id_idx on public.team_members (user_id);

create or replace function private.current_user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role_id from public.profiles where id = (select auth.uid());
$$;

revoke all on function private.current_user_role() from public, anon;
grant execute on function private.current_user_role() to authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_name text;
  v_team record;
  v_role_id text := 'field_executive';
  v_role_title text := 'Key Account Executive';
  v_region text := 'India West';
begin
  v_email := lower(coalesce(new.email, ''));
  v_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(v_email, '@', 1), 'Century Employee');

  select id, name, role_id, role_title, region
    into v_team
    from public.team_members
   where lower(email) = v_email
   limit 1;

  if found then
    v_name := v_team.name;
    v_role_id := v_team.role_id;
    v_role_title := v_team.role_title;
    v_region := v_team.region;
  end if;

  insert into public.profiles (id, email, full_name, role_id, role_title, region)
  values (new.id, v_email, v_name, v_role_id, v_role_title, v_region)
  on conflict (id) do update
    set email = excluded.email,
        full_name = excluded.full_name,
        role_id = excluded.role_id,
        role_title = excluded.role_title,
        region = excluded.region;

  if found then
    update public.team_members set user_id = new.id where id = v_team.id;
  else
    insert into public.team_members (id, name, role_title, role_id, region, territory, quota_usd, achieved_usd, active_status, email, user_id)
    values (
      'TM-' || substring(replace(new.id::text, '-', '') from 1 for 6),
      v_name,
      v_role_title,
      v_role_id,
      v_region,
      'Assigned Onboarding Territory',
      1000000,
      0,
      'Active',
      v_email,
      new.id
    );
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create or replace function private.sync_team_to_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.user_id is not null then
    update public.profiles
       set role_id = new.role_id,
           role_title = new.role_title,
           region = new.region,
           full_name = new.name
     where id = new.user_id;
  elsif new.email is not null then
    update public.profiles
       set role_id = new.role_id,
           role_title = new.role_title,
           region = new.region,
           full_name = new.name
     where lower(email) = lower(new.email);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_sync_team_to_profile on public.team_members;
create trigger trg_sync_team_to_profile
  after update of role_id, role_title, region, name, email on public.team_members
  for each row execute function private.sync_team_to_profile();
