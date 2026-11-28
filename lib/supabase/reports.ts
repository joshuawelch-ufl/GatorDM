import "server-only";
import { createClient } from "@/lib/supabase/server";

// Messages I already flagged (out of the ones on screen)
export async function getFlaggedIds(messageIds: string[]) {
  if (messageIds.length === 0) return new Set<string>();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("message_reports")
    .select("message_id")
    .in("message_id", messageIds);

  if (error) throw error;

  return new Set(data.map((r) => r.message_id));
}
