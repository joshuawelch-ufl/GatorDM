import "server-only";
import { createClient } from "@/lib/supabase/server";
import { validate } from "uuid";

export async function getChat(otherId: string, limit = 200) {
  if (!validate(otherId)) return null;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const me = auth?.claims?.sub;

  if (!me) return null;

  const { data: other, error: profileError } = await supabase
    .from("profiles")
    .select("id, name, email, major")
    .eq("id", otherId)
    .maybeSingle();

  if (profileError) throw profileError;
  if (!other || other.id === me) return null;

  // Me<->them convos
  const { data: messages, error } = await supabase
    .from("messages")
    .select("*")
    .in("sender_id", [me, other.id])
    .in("receiver_id", [me, other.id])
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  // Mark their messages to me as read since I opened the chat
  const { error: readError } = await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("sender_id", other.id)
    .eq("receiver_id", me)
    .is("read_at", null);

  if (readError) console.error("markRead failed", readError);

  // Removed by a moderator: don't send the text to the browser
  const visible = messages.map((m) => (m.removed_at ? { ...m, content: "" } : m));

  return { me, other, messages: visible.reverse() };
}
