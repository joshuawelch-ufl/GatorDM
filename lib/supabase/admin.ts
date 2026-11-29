import "server-only"; // Server only, can't be accessed by clients

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "./database.types";

// Server-side supabase client
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

export async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  const me = data?.claims?.sub;

  if (!me) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", me)
    .single();

  return profile?.is_admin ? me : null;
}

export async function getOpenReports() {
  if (!(await requireAdmin())) {
    throw new Error("Not an admin");
  }

  const db = createAdminClient();
  const { data, error } = await db
    .from("admin_reports")
    .select("*")
    .eq("status", "open")
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data;
}
