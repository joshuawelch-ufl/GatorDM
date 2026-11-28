import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function getInbox() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const me = auth?.claims?.sub;

  if (!me) return null;

  // One row per convo, newest first
  const { data: conversations, error } = await supabase
    .from("inbox")
    .select("*")
    .order("last_message_at", { ascending: false });

  if (error) throw error;

  return { me, conversations };
}
