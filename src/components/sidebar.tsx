import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getInbox } from "@/lib/supabase/inbox";
import Avatar from "@/components/avatar";
import InboxList from "@/components/inbox-list";
import NewChatButton from "@/components/new-chat-button";
import SignOutButton from "@/components/sign-out-button";

export default async function Sidebar() {
  const inbox = await getInbox();
  if (!inbox) return null;

  const supabase = await createClient();

  // Everyone else (for the + button) and me (for the footer)
  const [{ data: profiles, error }, { data: profile }] = await Promise.all([
    supabase.from("profiles").select("id, name, major").neq("id", inbox.me).order("name"),
    supabase.from("profiles").select("name, email, is_admin").eq("id", inbox.me).maybeSingle(),
  ]);

  if (error) throw error;

  return (
    <>
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <h1 className="text-lg font-bold text-zinc-900">Messages</h1>
        <div className="flex items-center gap-2">
          {/* Admins only, the /admin page also checks */}
          {profile?.is_admin && (
            <Link
              href="/admin"
              title="Flagged messages"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            >
              <ShieldCheck className="h-5 w-5" />
            </Link>
          )}
          <NewChatButton profiles={profiles ?? []} />
        </div>
      </div>

      <InboxList conversations={inbox.conversations ?? []} />

      <footer className="flex items-center gap-3 border-t border-zinc-200 px-5 py-3">
        <Avatar id={inbox.me} name={profile?.name ?? null} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-zinc-900">{profile?.name}</p>
          <p className="truncate text-xs text-zinc-500">{profile?.email}</p>
        </div>
        <SignOutButton />
      </footer>
    </>
  );
}

export function SidebarSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-5" aria-busy>
      <div className="h-6 w-28 animate-pulse rounded bg-zinc-100" />
      <div className="h-10 animate-pulse rounded-lg bg-zinc-100" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="h-11 w-11 animate-pulse rounded-full bg-zinc-100" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-3 w-2/3 animate-pulse rounded bg-zinc-100" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-zinc-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
