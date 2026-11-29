"use client";

import { useState, useTransition } from "react";
import { flagMessage } from "@/lib/actions/reports";
import { REPORT_REASONS, REASON_LABELS, type ReportReason } from "@/lib/moderation/reasons";

const MAX_DETAILS = 500; // must match the check in message_reports

export default function FlagButton({
  messageId,
  flagged: initialFlagged = false,
}: {
  messageId: string;
  flagged?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [flagged, setFlagged] = useState(initialFlagged);
  const [reason, setReason] = useState<ReportReason | null>(null); // null = still picking
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (flagged) {
    return <span className="text-xs text-zinc-400">Flagged</span>;
  }

  // Start fresh every time the menu opens/closes
  function toggle() {
    setOpen((o) => !o);
    setReason(null);
    setDetails("");
    setError(null);
  }

  function submit(chosen: ReportReason) {
    setError(null);
    startTransition(async () => {
      const result = await flagMessage(messageId, chosen, details);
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
        onClick={toggle}
        aria-label="Flag message"
        title="Flag message"
        className="rounded p-1 text-zinc-400 opacity-0 transition-opacity hover:text-red-600 group-hover:opacity-100 focus:opacity-100"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M3.5 2.75a.75.75 0 0 0-1.5 0v14.5a.75.75 0 0 0 1.5 0v-4.392l1.657-.348a6.449 6.449 0 0 1 4.271.572 7.948 7.948 0 0 0 5.965.524l2.078-.64A.75.75 0 0 0 18 12.25v-8.5a.75.75 0 0 0-.904-.734l-2.38.501a7.25 7.25 0 0 1-4.186-.363l-.502-.2a8.75 8.75 0 0 0-5.053-.439l-1.475.31V2.75Z" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-10 mt-1 w-60 rounded-lg border bg-white p-1 shadow-lg">
          {!reason ? (
            // Step 1: pick a reason
            <>
              <p className="px-2 py-1 text-xs font-medium text-zinc-500">Why are you flagging this?</p>
              {REPORT_REASONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReason(r)}
                  className="block w-full rounded px-2 py-1.5 text-left text-sm hover:bg-zinc-100"
                >
                  {REASON_LABELS[r]}
                </button>
              ))}
            </>
          ) : (
            // Step 2: optional note, then report
            <div className="flex flex-col gap-2 p-1">
              <p className="text-xs font-medium text-zinc-500">{REASON_LABELS[reason]}</p>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                maxLength={MAX_DETAILS}
                rows={3}
                autoFocus
                placeholder="Add details (optional)"
                aria-label="Details"
                className="w-full resize-none rounded border border-zinc-200 px-2 py-1.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-[#0021A5]"
              />
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-zinc-400">
                  {details.length}/{MAX_DETAILS}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => setReason(null)}
                    className="rounded px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-100 disabled:opacity-50"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => submit(reason)}
                    className="rounded bg-red-600 px-2 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {pending ? "Reporting..." : "Report"}
                  </button>
                </div>
              </div>
            </div>
          )}
          {error && <p className="px-2 py-1 text-xs text-red-600">{error}</p>}
        </div>
      )}
    </div>
  );
}
