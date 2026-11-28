import Link from "next/link";
import { getInbox } from "@/lib/supabase/inbox";
import MessageTime from "@/components/message-time";

// UF orange, UF blue, black (same as Figma)
const AVATAR_COLORS = ["bg-[#FA4616]", "bg-[#0021A5]", "bg-zinc-900"];

function initials(name: string | null) {
  const parts = (name ?? "").trim().split(/\s+/);
  const first = parts[0]?.charAt(0).toUpperCase() ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0).toLowerCase() : "";
  return first + last;
}

// Same person always gets the same color
function avatarColor(id: string | null) {
  let hash = 0;
  for (const ch of id ?? "") hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default async function Inbox({ activeId }: { activeId?: string }) {
  const inbox = await getInbox();
  if (!inbox) return null;

  const { conversations } = inbox;

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <h2 className="px-5 pt-5 pb-4 text-xl font-bold text-zinc-900">Messages</h2>

      {conversations.length === 0 ? (
        <p className="px-5 pb-5 text-sm text-zinc-500">No conversations yet.</p>
      ) : (
        <ul className="flex flex-col">
          {conversations.map((c) => {
            const unread = (c.unread_count ?? 0) > 0;
            const active = c.other_id === activeId;

            return (
              <li key={c.other_id}>
                <Link
                  href={`/chat/${c.other_id}`}
                  className={`flex items-start gap-3 border-l-2 px-5 py-3 transition-colors ${
                    active
                      ? "border-[#FA4616] bg-[#FFF1EC]"
                      : "border-transparent hover:bg-zinc-50"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${avatarColor(c.other_id)}`}
                  >
                    {initials(c.other_name)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-bold text-zinc-900">
                        {c.other_name}
                      </p>
                      <span
                        className={`shrink-0 text-xs ${unread ? "font-semibold text-[#FA4616]" : "text-zinc-500"}`}
                      >
                        {c.last_message_at && <MessageTime iso={c.last_message_at} />}
                      </span>
                    </div>

                    {c.other_major && (
                      <p className="truncate text-xs text-zinc-500">{c.other_major}</p>
                    )}

                    <div className="flex items-center gap-2">
                      <p
                        className={`truncate text-sm ${unread ? "font-semibold text-zinc-900" : "text-zinc-700"}`}
                      >
                        {c.last_message}
                      </p>
                      {unread && (
                        <span
                          className="ml-auto h-2 w-2 shrink-0 rounded-full bg-[#FA4616]"
                          aria-label={`${c.unread_count} unread`}
                        />
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
