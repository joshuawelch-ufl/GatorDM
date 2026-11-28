"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Avatar from "@/components/avatar";

type Profile = {
  id: string;
  name: string;
  major: string | null;
};

// The black + button: pick someone to start a chat with
export default function NewChatButton({ profiles }: { profiles: Profile[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  // Escape closes it
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const q = query.trim().toLowerCase();
  const shown = q
    ? profiles.filter(
        (p) => p.name.toLowerCase().includes(q) || p.major?.toLowerCase().includes(q),
      )
    : profiles;

  function close() {
    setOpen(false);
    setQuery("");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="New message"
        title="New message"
        className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-white transition-colors hover:bg-zinc-700"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden>
          <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={close}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-chat-title"
            className="flex max-h-[80dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <h2 id="new-chat-title" className="text-lg font-bold text-zinc-900">
                New message
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden>
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            </div>

            <div className="px-5 pb-3">
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or major"
                aria-label="Search people"
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-[#0021A5] focus:ring-1 focus:ring-[#0021A5]"
              />
            </div>

            <ul className="min-h-0 flex-1 overflow-y-auto pb-2">
              {shown.length === 0 && (
                <li className="px-5 py-4 text-sm text-zinc-500">
                  {profiles.length === 0 ? "No other users yet." : `No matches for “${query}”.`}
                </li>
              )}
              {shown.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/chat/${p.id}`}
                    onClick={close}
                    className="flex items-center gap-3 px-5 py-2.5 hover:bg-zinc-50"
                  >
                    <Avatar id={p.id} name={p.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-900">{p.name}</p>
                      {p.major && <p className="truncate text-xs text-zinc-500">{p.major}</p>}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}
