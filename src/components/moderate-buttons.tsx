"use client";

import { useState, useTransition } from "react";
import { moderateReport } from "@/lib/actions/admin";

// Remove / Dismiss for one report on the admin page
export default function ModerateButtons({ reportId }: { reportId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function act(action: "remove" | "dismiss") {
    if (action === "remove" && !confirm("Hide this message from both users?")) return;

    setError(null);
    startTransition(async () => {
      const result = await moderateReport(reportId, action);
      // On success the page refreshes (revalidatePath) and this report disappears
      if (!result.ok) setError(result.error ?? "Something went wrong");
    });
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => act("remove")}
        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
      >
        Remove message
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => act("dismiss")}
        className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
      >
        Dismiss
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
