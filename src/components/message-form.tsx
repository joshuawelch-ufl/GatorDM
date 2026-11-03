"use client";

import { sendMessage } from "@/lib/actions/messages";
import type { Message } from "@/lib/supabase/types";
import { useActionState } from "react";

export default function MessageForm({
  receiverId,
  onSent,
}: {
  receiverId: string;
  onSent: (msg: Message) => void;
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
    <form action={formAction} className="flex flex-col gap-2 border-t pt-3">
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <input
          name="content"
          className="flex-1 rounded border px-3 py-2 disabled:opacity-50"
          placeholder="Message..."
          maxLength={2000}
          autoComplete="off"
          disabled={pending}
          required
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-orange-600 px-4 py-2 font-medium text-white disabled:opacity-50"
        >
          {pending ? "..." : "Send"}
        </button>
      </div>
    </form>
  );
}
