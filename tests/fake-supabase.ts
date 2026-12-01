import { vi } from "vitest";
import { createClient } from "@/lib/supabase/server";

// The signed-in user in every test
export const ME = "920af0b3-2268-4380-8a41-a27bc2fcfa24";

type Options = {
  userId?: string | null;
  result?: { data: unknown; error: unknown };
};

// A fake Supabase client so we can test
export function fakeSupabase({
  userId = ME,
  result = { data: { id: "fake-id" }, error: null },
}: Options = {}) {
  const insert = vi.fn(() => ({
    select: () => ({ single: async () => result }),
  }));
  const from = vi.fn(() => ({ insert }));

  vi.mocked(createClient).mockResolvedValue({
    auth: {
      getClaims: async () => ({
        data: userId ? { claims: { sub: userId } } : null,
      }),
    },
    from,
  } as never);

  return { from, insert };
}
