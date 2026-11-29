-- =========================================================
-- GatorDM admin moderation
-- Admin actions run in server code with the service role key,
-- so the DB only needs these columns
-- =========================================================

-- Who is an admin (set by hand in the SQL editor; users can't edit it)
alter table public.profiles add column is_admin boolean not null default false;

-- When set, the app hides the message (content stays in the DB)
alter table public.messages add column removed_at timestamptz;

-- Which admin handled the report
alter table public.message_reports
  add column reviewed_by uuid references public.profiles(id) on delete set null;
