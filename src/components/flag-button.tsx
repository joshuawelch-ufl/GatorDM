"use client";

import { useState, useTransition } from "react";
import { flagMessage } from "@/lib/actions/reports";
import { REPORT_REASONS, REASON_LABELS, type ReportReason } from "@/lib/moderation/reasons";

export default function FlagButton({
  messageId,
  flagged: initialFlagged = false,
}: {
  messageId: string;
  flagged?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [flagged, setFlagged] = useState(initialFlagged);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (flagged) {
    return <span className="text-xs text-zinc-400">Flagged</span>;
  }

  function submit(reason: ReportReason) {
    setError(null);
    startTransition(async () => {
      const result = await flagMessage(messageId, reason);
      if (result.error) {
        setError(result.error);
        // already flagged in another tab, just show it as flagged
        if (result.error.includes("already")) setFlagged(true);
        return;
      }
      setFlagged(true);
      setOpen(false);
    });
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Flag message"
        title="Flag message"
        className="rounded p-1 text-zinc-400 opacity-0 transition-opacity hover:text-red-600 group-hover:opacity-100 focus:opacity-100"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M3.5 2.75a.75.75 0 0 0-1.5 0v14.5a.75.75 0 0 0 1.5 0v-4.392l1.657-.348a6.449 6.449 0 0 1 4.271.572 7.948 7.948 0 0 0 5.965.524l2.078-.64A.75.75 0 0 0 18 12.25v-8.5a.75.75 0 0 0-.904-.734l-2.38.501a7.25 7.25 0 0 1-4.186-.363l-.502-.2a8.75 8.75 0 0 0-5.053-.439l-1.475.31V2.75Z" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-10 mt-1 w-44 rounded-lg border bg-white p-1 shadow-lg">
          <p className="px-2 py-1 text-xs font-medium text-zinc-500">Why are you flagging this?</p>
          {REPORT_REASONS.map((reason) => (
            <button
              key={reason}
              type="button"
              disabled={pending}
              onClick={() => submit(reason)}
              className="block w-full rounded px-2 py-1.5 text-left text-sm hover:bg-zinc-100 disabled:opacity-50"
            >
              {REASON_LABELS[reason]}
            </button>
          ))}
          {error && <p className="px-2 py-1 text-xs text-red-600">{error}</p>}
        </div>
      )}
    </div>
  );
}
