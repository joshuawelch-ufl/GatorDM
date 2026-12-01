import { describe, it, expect, vi, beforeEach } from "vitest";
import { sendMessage } from "@/lib/actions/messages";
import { fakeSupabase, ME } from "../fake-supabase";

// Replace Supabase and report routing with fakes
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

const FRIEND = "920af0b3-2268-4380-8a41-a27bc2fcfa24";

describe("sendMessage", () => {
  beforeEach(() => {
    fakeSupabase();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("rejects an empty message", async () => {
    expect(await sendMessage(FRIEND, "   ")).toEqual({
      error: "Text messages must be between 1-2000 characters.",
    });
  });

  it("rejects a message over 2000 characters", async () => {
    const res = await sendMessage(FRIEND, "a".repeat(2001));
    expect(res.error).toMatch(/1-2000/);
  });

  it("accepts a message of exactly 2000 characters", async () => {
    const res = await sendMessage(FRIEND, "a".repeat(2000));
    expect(res.error).toBeUndefined();
  });

  it("rejects a recipient that isn't a valid UUID", async () => {
    expect(await sendMessage("not-a-valid-id", "hello")).toEqual({
      error: "Invalid recipient",
    });
  });

  it("requires the user to be signed in", async () => {
    fakeSupabase({ userId: null });
    expect(await sendMessage(FRIEND, "hello")).toEqual({
      error: "You must be signed in.",
    });
  });

  it("won't let you message yourself", async () => {
    expect(await sendMessage(ME, "hello")).toEqual({
      error: "You can't message yourself.",
    });
  });

  it("trims the text and saves it with the right sender and receiver", async () => {
    const { from, insert } = fakeSupabase();
    const res = await sendMessage(FRIEND, "  hey there  ");

    expect(from).toHaveBeenCalledWith("messages");
    expect(insert).toHaveBeenCalledWith({
      sender_id: ME,
      receiver_id: FRIEND,
      content: "hey there",
    });
    expect(res.data).toEqual({ id: "fake-id" });
  });

  it("returns a friendly error when the database insert fails", async () => {
    fakeSupabase({ result: { data: null, error: { message: "yeet" } } });
    expect(await sendMessage(FRIEND, "hello")).toEqual({
      error: "Could not send message. Please try again...",
    });
  });
});
