"use server";

import { validate } from "uuid";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type Message = Database["public"]["Tables"]["messages"]["Row"];
type Result<T> = { data: T; error?: never } | { data?: never; error: string };

export async function sendMessage(
  receiverId: string,
  content: string,
): Promise<Result<Message>> {
  const text = typeof content === "string" ? content.trim() : "";

  if (!text || text.length > 2000) {
    return { error: "Text messages must be between 1-2000 characters." };
  }

  if (typeof receiverId !== "string" || !validate(receiverId)) {
    return { error: "Invalid recipient" };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const me = auth?.claims?.sub;

  if (!me) return { error: "You must be signed in." };
  if (receiverId === me) return { error: "You can't message yourself." };

  const { data, error } = await supabase
    .from("messages")
    .insert({ sender_id: me, receiver_id: receiverId, content: text })
    .select()
    .single();

  if (error) {
    console.error("sendMessage failed", error);
    return { error: "Could not send message. Please try again..." };
  }

  return { data };
}
