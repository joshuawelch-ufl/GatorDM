"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import type { Database } from "@/lib/supabase/database.types";
import Avatar from "@/components/avatar";
import MessageTime from "@/components/message-time";

type Conversation = Database["public"]["Views"]["inbox"]["Row"];

export default function InboxList({ conversations }: { conversations: Conversation[] }) {
  const { id: activeId } = useParams<{ id?: string }>();
  const [query, setQuery] = useState("");

  // Search by name or major
  const q = query.trim().toLowerCase();
  const shown = q
    ? conversations.filter(
        (c) =>
          c.other_name?.toLowerCase().includes(q) || c.other_major?.toLowerCase().includes(q),
      )
    : conversations;

  return (
    <>
      <div className="px-5 pb-3">
        <label className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 focus-within:border-[#0021A5] focus-within:ring-1 focus-within:ring-[#0021A5]">
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden>
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.45 4.39l3.08 3.08a.75.75 0 1 1-1.06 1.06l-3.08-3.08A7 7 0 0 1 2 9Z"
              clipRule="evenodd"
            />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or major"
            aria-label="Search conversations"
            className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
          />
        </label>
      </div>

      <ul className="min-h-0 flex-1 overflow-y-auto">
        {conversations.length === 0 && (
          <li className="px-5 py-4 text-sm text-zinc-500">
            No conversations yet. Press + to start one.
          </li>
        )}
        {conversations.length > 0 && shown.length === 0 && (
          <li className="px-5 py-4 text-sm text-zinc-500">No matches for “{query}”.</li>
        )}

        {shown.map((c) => {
          const unread = (c.unread_count ?? 0) > 0;
          const active = c.other_id === activeId;

          return (
            <li key={c.other_id}>
              <Link
                href={`/chat/${c.other_id}`}
                aria-current={active ? "page" : undefined}
                className={`flex items-start gap-3 border-l-[3px] px-5 py-3 transition-colors ${
                  active ? "border-[#FA4616] bg-[#FFF1EC]" : "border-transparent hover:bg-zinc-50"
                }`}
              >
                <Avatar id={c.other_id} name={c.other_name} />

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-sm font-bold text-zinc-900">{c.other_name}</p>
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
    </>
  );
}
