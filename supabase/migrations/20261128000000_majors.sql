-- Majors list for the sign-up dropdown (already exists in the hosted DB, so this is safe to re-run)
create table if not exists public.majors (
  name text primary key
);

alter table public.majors enable row level security;

-- Sign-up page runs before login, so anon needs to read it
drop policy if exists "Anyone can read majors" on public.majors;
create policy "Anyone can read majors"
  on public.majors for select
  to anon, authenticated
  using (true);

-- Save the major picked at sign-up onto the profile
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, name, major)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'major'
  );
  return new;
end;
$$;
