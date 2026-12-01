import { describe, it, expect, vi, beforeEach } from "vitest";
import { flagMessage } from "@/lib/actions/reports";
import { routeReport } from "@/lib/moderation/route-report";
import type { ReportReason } from "@/lib/moderation/reasons";
import { fakeSupabase } from "../fake-supabase";

// Replace Supabase and report routing with fakes
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("@/lib/moderation/route-report", () => ({ routeReport: vi.fn() }));

const MESSAGE = "920af0b3-2268-4380-8a41-a27bc2fcfa24";

describe("flagMessage", () => {
  beforeEach(() => {
    fakeSupabase();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("rejects an invalid message id", async () => {
    expect(await flagMessage("invalid-message-id", "spam")).toEqual({
      error: "Invalid message",
    });
  });

  it("rejects a reason that isn't on the list", async () => {
    expect(await flagMessage(MESSAGE, "trash" as ReportReason)).toEqual({
      error: "Invalid reason",
    });
  });

  it("requires the user to be signed in", async () => {
    fakeSupabase({ userId: null });
    expect(await flagMessage(MESSAGE, "spam")).toEqual({
      error: "You must be signed in.",
    });
  });

  it("saves the report and trims details to 500 characters", async () => {
    const { insert } = fakeSupabase();
    const res = await flagMessage(
      MESSAGE,
      "harassment",
      "  " + "x".repeat(600),
    );

    expect(res).toEqual({ ok: true });
    expect(insert).toHaveBeenCalledWith({
      message_id: MESSAGE,
      reason: "harassment",
      details: "x".repeat(500),
    });
    expect(routeReport).toHaveBeenCalledWith({ id: "fake-id" });
  });

  it("stores empty details as null", async () => {
    const { insert } = fakeSupabase();
    await flagMessage(MESSAGE, "spam", "   ");
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ details: null }),
    );
  });

  it("tells the user when they already flagged the message", async () => {
    fakeSupabase({ result: { data: null, error: { code: "23505" } } });
    expect(await flagMessage(MESSAGE, "spam")).toEqual({
      error: "You already flagged this message.",
    });
  });

  it("blocks flagging a message that wasn't sent to you", async () => {
    fakeSupabase({ result: { data: null, error: { code: "42501" } } });
    expect(await flagMessage(MESSAGE, "spam")).toEqual({
      error: "You can't flag this message.",
    });
  });
});
