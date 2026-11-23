-- =========================================================
-- GatorDM message reports (flagging)
-- Reports wait here until moderation is set up
-- =========================================================

create table public.message_reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  reporter_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  reason text not null check (reason in ('spam', 'harassment', 'inappropriate', 'other')),
  details text check (char_length(details) <= 500),
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  routed_to text,  -- where the report got sent, null until moderation is hooked up
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (message_id, reporter_id)  -- can only flag a message once
);

create index message_reports_status_idx on public.message_reports (status, created_at desc);

-- ---------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------

alter table public.message_reports enable row level security;

-- You can only flag messages sent to you
create policy "Users can flag messages they received"
  on public.message_reports for insert to authenticated
  with check (
    (select auth.uid()) = reporter_id
    and exists (
      select 1 from public.messages m
      where m.id = message_id and m.receiver_id = (select auth.uid())
    )
  );

-- You can see your own reports (so the UI knows what's flagged)
create policy "Users can view their own reports"
  on public.message_reports for select to authenticated
  using ((select auth.uid()) = reporter_id);

-- No update/delete policies: only moderators (service role) change reports

-- Users only pick the message, reason and details (status/routed_to are for moderators)
revoke insert, update, delete on public.message_reports from authenticated, anon;
grant insert (message_id, reason, details) on public.message_reports to authenticated;
grant select on public.message_reports to authenticated;
