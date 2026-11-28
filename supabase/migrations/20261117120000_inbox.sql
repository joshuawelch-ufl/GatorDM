-- =========================================================
-- GatorDM inbox
-- Adds unread tracking and a view with one row per convo
-- =========================================================

-- ---------------------------------------------------------
-- Unread
-- ---------------------------------------------------------

-- null = unread, set when the receiver opens the chat
alter table public.messages add column read_at timestamptz;

create index messages_unread_idx
  on public.messages (receiver_id, sender_id)
  where read_at is null;

-- Receivers can mark messages as read
create policy "Receivers can mark messages as read"
  on public.messages for update to authenticated
  using ((select auth.uid()) = receiver_id)
  with check ((select auth.uid()) = receiver_id);

-- Only read_at is editable (content etc. stays locked)
revoke update on public.messages from authenticated;
grant update (read_at) on public.messages to authenticated;

-- ---------------------------------------------------------
-- Inbox view
-- ---------------------------------------------------------

-- One row per person I've talked to: their profile, the last message, and unread count
-- security_invoker so the messages RLS still applies to whoever is querying
create view public.inbox
with (security_invoker = true)
as
with my_messages as (
  select
    m.*,
    case
      when m.sender_id = (select auth.uid()) then m.receiver_id
      else m.sender_id
    end as other_id
  from public.messages m
  where (select auth.uid()) in (m.sender_id, m.receiver_id)
),
latest as (
  select distinct on (other_id)
    other_id,
    id as last_message_id,
    content as last_message,
    sender_id as last_sender_id,
    created_at as last_message_at
  from my_messages
  order by other_id, created_at desc
),
unread as (
  select other_id, count(*)::int as unread_count
  from my_messages
  where receiver_id = (select auth.uid()) and read_at is null
  group by other_id
)
select
  l.other_id,
  p.name as other_name,
  p.email as other_email,
  p.major as other_major,
  l.last_message_id,
  l.last_message,
  l.last_sender_id,
  l.last_message_at,
  coalesce(u.unread_count, 0) as unread_count
from latest l
join public.profiles p on p.id = l.other_id
left join unread u on u.other_id = l.other_id;

grant select on public.inbox to authenticated;
