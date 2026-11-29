-- =========================================================
-- GatorDM admin reports view
-- One flat row per report for the admin page
-- =========================================================

create view public.admin_reports
with (security_invoker = true)
as
select
  r.id,
  r.status,
  r.reason,
  r.details,
  r.created_at,
  m.id         as message_id,
  m.content,
  m.created_at as message_created_at,
  m.removed_at,
  s.name       as sender_name,
  s.email      as sender_email,
  rp.name      as reporter_name,
  rp.email     as reporter_email
from public.message_reports r
join public.messages m  on m.id  = r.message_id
join public.profiles s  on s.id  = m.sender_id
join public.profiles rp on rp.id = r.reporter_id;

-- Only the secret-key client (server code) can read it
revoke all on public.admin_reports from anon, authenticated;
