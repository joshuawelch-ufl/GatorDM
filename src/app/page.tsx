import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/sign-out-button";
import Inbox from "@/components/inbox";

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) redirect("/sign-in");

  const userId = data.claims.sub;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">GatorDM</h1>

      <Suspense fallback={<p>Loading...</p>}>
        <CurrentUser supabase={supabase} userId={userId} />
      </Suspense>

      <Suspense fallback={<p>Loading...</p>}>
        <Inbox />
      </Suspense>

      <h1 className="text-xl font-semibold">Users</h1>

      <Suspense fallback={<p>Loading...</p>}>
        <ListUsers supabase={supabase} userId={userId} />
      </Suspense>
    </div>
  );
}

async function ListUsers({ supabase, userId }) {
  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("id, name, email")
    .neq("id", userId);

  if (error) throw error;

  return (
    <div className="flex flex-col gap-6 pb-6">
      {(profiles ?? []).map((profile) => (
        <div key={profile.id} className="border rounded-lg p-2">
          <a href={`/chat/${profile.id}`}>
            {profile.name} ({profile.email})
          </a>
        </div>
      ))}
    </div>
  );
}

async function CurrentUser({ supabase, userId }) {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("name, email")
    .eq("id", userId)
    .single();

  if (error) throw error;

  return (
    <div>
      <p className="font-medium">Welcome Back, {profile?.name}</p>
      <p className="text-sm text-zinc-500">{profile?.email}</p>
      <SignOutButton />
    </div>
  );
}
