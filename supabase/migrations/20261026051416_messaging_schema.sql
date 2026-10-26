-- =========================================================
-- GatorDM messaging schema
-- Replaces the hand-made profiles/messages tables (both empty)
-- =========================================================

drop table if exists public.messages;
drop table if exists public.profiles;

-- ---------------------------------------------------------
-- Tables
-- ---------------------------------------------------------

-- This is for courses, we will need to insert from UF API later
create table public.courses (
  code text primary key check (code ~ '^[A-Z]{3}[0-9]{4}[A-Z]?$'),  -- e.g. CEN3031, CHM2045L
  title text
);

-- One row per user, created automatically on sign-up (see trigger below)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text not null,
  major text,
  created_at timestamptz not null default now()
);

create table public.profile_courses (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  course_code text not null references public.courses(code) on delete cascade,
  primary key (profile_id, course_code)
);

-- One row per direct message
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now(),
  check (sender_id <> receiver_id)
);

create index messages_sender_idx on public.messages (sender_id, created_at desc);
create index messages_receiver_idx on public.messages (receiver_id, created_at desc);
create index profile_courses_course_idx on public.profile_courses (course_code);

-- ---------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.messages enable row level security;

-- Profiles: any signed-in user can look people up; you can only edit your own
create policy "Signed-in users can view profiles"
  on public.profiles for select to authenticated
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Only these columns are editable (id and email are locked)
revoke update on public.profiles from authenticated;
grant update (name, major) on public.profiles to authenticated;

-- Messages: read ones you sent or received; send only as yourself
create policy "Users can read messages they sent or received"
  on public.messages for select to authenticated
  using ((select auth.uid()) in (sender_id, receiver_id));

create policy "Users can only send messages as themselves"
  on public.messages for insert to authenticated
  with check ((select auth.uid()) = sender_id);

-- No update/delete policies: messages can't be edited or deleted (for now)

-- Courses: read-only for users (populated from the UF API with the service role key)
create policy "Signed-in users can view courses"
  on public.courses for select to authenticated
  using (true);

-- Profile courses: anyone signed in can see who's in a course; you manage only your own
create policy "Signed-in users can view course enrollments"
  on public.profile_courses for select to authenticated
  using (true);

create policy "Users can add their own courses"
  on public.profile_courses for insert to authenticated
  with check ((select auth.uid()) = profile_id);

create policy "Users can remove their own courses"
  on public.profile_courses for delete to authenticated
  using ((select auth.uid()) = profile_id);

-- ---------------------------------------------------------
-- Auto-create a profile when someone signs up
-- ---------------------------------------------------------

create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row level security (auth protections)
alter table public.profiles enable row level security;
alter table public.messages enable row level security;
alter table public.courses enable row level security;
alter table public.profile_courses enable row level security;

-- ---------------------------------------------------------
-- Only allow @ufl.edu sign-ups (Auth "Before User Created" hook)
-- Must also be enabled in the dashboard
-- ---------------------------------------------------------

create function public.hook_restrict_to_ufl(event jsonb)
returns jsonb
language plpgsql
as $$
begin
  if lower(event -> 'user' ->> 'email') not like '%@ufl.edu' then
    return jsonb_build_object(
      'error', jsonb_build_object(
        'http_code', 403,
        'message', 'Only @ufl.edu emails are allowed to join GatorDM.'
      )
    );
  end if;
  return '{}'::jsonb;
end;
$$;

-- Only Supabase Auth may call the hook
grant execute on function public.hook_restrict_to_ufl(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_restrict_to_ufl(jsonb) from authenticated, anon, public;

-- ---------------------------------------------------------
-- Realtime (dropping the table removed it, so add it back)
-- ---------------------------------------------------------

alter publication supabase_realtime add table public.messages;
