"use server";

import { validate } from "uuid";
import { createClient } from "@/lib/supabase/server";
import { routeReport } from "@/lib/moderation/route-report";
import { REPORT_REASONS, type ReportReason } from "@/lib/moderation/reasons";

type Result = { ok: true; error?: never } | { ok?: never; error: string };

export async function flagMessage(
  messageId: string,
  reason: ReportReason,
  details?: string,
): Promise<Result> {
  if (typeof messageId !== "string" || !validate(messageId)) {
    return { error: "Invalid message" };
  }

  if (!REPORT_REASONS.includes(reason)) {
    return { error: "Invalid reason" };
  }

  const note = typeof details === "string" ? details.trim().slice(0, 500) : "";

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const me = auth?.claims?.sub;

  if (!me) return { error: "You must be signed in." };

  const { data, error } = await supabase
    .from("message_reports")
    .insert({ message_id: messageId, reason, details: note || null })
    .select()
    .single();

  if (error) {
    // unique violation, already flagged
    if (error.code === "23505") return { error: "You already flagged this message." };
    // RLS, not a message sent to you
    if (error.code === "42501") return { error: "You can't flag this message." };

    console.error("flagMessage failed", error);
    return { error: "Could not flag message. Please try again..." };
  }

  // Report is already saved, so don't fail if routing breaks
  try {
    await routeReport(data);
  } catch (e) {
    console.error("routeReport failed", e);
  }

  return { ok: true };
}
