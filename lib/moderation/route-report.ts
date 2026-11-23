import "server-only";
import type { Database } from "@/lib/supabase/database.types";

type Report = Database["public"]["Tables"]["message_reports"]["Row"];

// Sends a flagged message to the right place
// No moderation setup yet so this does nothing, reports just sit in message_reports as "open"
// TODO: hook up moderation here (slack webhook, email, admin page, etc.) and set routed_to
export async function routeReport(report: Report) {
  void report;
}
