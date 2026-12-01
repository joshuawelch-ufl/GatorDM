"use client";

import { sendMessage } from "@/lib/actions/messages";
import type { Message } from "@/lib/supabase/types";
import { useActionState } from "react";

export default function MessageForm({
  receiverId,
  onSent,
  onTyping,
}: {
  receiverId: string;
  onSent: (msg: Message) => void;
  onTyping: () => void;
}) {
  const [error, formAction, pending] = useActionState(
    async (_prev: string | null, formData: FormData) => {
      const result = await sendMessage(
        receiverId,
        String(formData.get("content") ?? ""),
      );
      if (result.error) return result.error;
      onSent(result.data);
      return null;
    },
    null,
  );

  return (
    <form action={formAction} className="flex flex-col gap-2 border-t border-zinc-200 bg-white px-5 py-3">
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3">
        <input
          name="content"
          className="min-w-0 flex-1 rounded-lg border border-zinc-200 px-4 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-[#0021A5] focus:ring-1 focus:ring-[#0021A5] disabled:opacity-50"
          placeholder="Type a message"
          aria-label="Message"
          maxLength={2000}
          autoComplete="off"
          disabled={pending}
          onChange={onTyping}
          required
        />
        <button
          type="submit"
          disabled={pending}
          className="flex shrink-0 items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:opacity-50"
        >
          {pending ? "Sending..." : "Send"}
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
            <path
              fillRule="evenodd"
              d="M3 10a.75.75 0 0 1 .75-.75h10.64l-4.22-4.22a.75.75 0 1 1 1.06-1.06l5.5 5.5a.75.75 0 0 1 0 1.06l-5.5 5.5a.75.75 0 1 1-1.06-1.06l4.22-4.22H3.75A.75.75 0 0 1 3 10Z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>
    </form>
  );
}
