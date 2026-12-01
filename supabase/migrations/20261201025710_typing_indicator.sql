-- Receving the indicator (select)
create policy "chat members can receive typing ind"
on realtime.messages for select to authenticated
using (
    realtime.messages.extension = 'broadcast'
    and realtime.topic() like 'typing:%'
    and auth.uid()::text in (
        split_part(realtime.topic(), ':', 2), -- usser one
        split_part(realtime.topic(), ':', 3)  -- user two
    )
);

-- Sending the indicator (insert)
create policy "chat members can send typing ind"
on realtime.messages for insert to authenticated
with check (
    realtime.messages.extension = 'broadcast'
    and realtime.topic() like 'typing:%'
    and auth.uid()::text in (
        split_part(realtime.topic(), ':', 2), -- usser one
        split_part(realtime.topic(), ':', 3)  -- user two
    )
);