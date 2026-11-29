"use server";

import { validate } from "uuid";
import { revalidatePath } from "next/cache";
import { createAdminClient, requireAdmin } from "@/lib/supabase/admin";

type Result = { ok: boolean; error?: string };

// For the button
export async function moderateReport(
  reportId: string,
  action: "remove" | "dismiss",
): Promise<Result> {
  if (typeof reportId !== "string" || !validate(reportId)) {
    return { ok: false, error: "Invalid report ID" };
  }

  const adminId = await requireAdmin();
  if (!adminId) return { ok: false, error: "Not an admin" };

  if (action !== "remove" && action !== "dismiss") {
    return { ok: false, error: "Invalid action" };
  }

  const db = createAdminClient();

  const { data: report } = await db
    .from("message_reports")
    .select("message_id")
    .eq("id", reportId)
    .eq("status", "open")
    .maybeSingle();

  if (!report) {
    return { ok: false, error: "Report not found or already moderated" };
  }

  const now = new Date().toISOString();

  if (action === "remove") {
    const { error } = await db
      .from("messages")
      .update({ removed_at: now })
      .eq("id", report.message_id);

    if (error) {
      console.error("Failed to remove message", error);
      return { ok: false, error: "Failed to remove message" };
    }
  }

  const { error } = await db
    .from("message_reports")
    .update({
      status: action === "remove" ? "resolved" : "dismissed",
      reviewed_at: now,
      reviewed_by: adminId,
    })
    .eq("message_id", report.message_id)
    .eq("status", "open");

  if (error) {
    console.error("Failed to update report status", error);
    return { ok: false, error: "Failed to update report status" };
  }

  revalidatePath("/admin");
  return { ok: true };
}

export async function getOpenReports() {
  if (!(await requireAdmin())) {
    throw new Error("Not an admin");
  }

  const db = createAdminClient();
  const { data, error } = await db
    .from("message_reports")
    .select("*")
    .eq("status", "open")
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data;
}
