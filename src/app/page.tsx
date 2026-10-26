import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "../components/sign-out-button";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">GatorDM</h1>
      <Suspense fallback={<p className="text-zinc-500">Loading...</p>}>
        <CurrentUser />
      </Suspense>
    </div>
  );
}

async function CurrentUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/sign-in");

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, email")
    .eq("id", data.claims.sub)
    .single();

  return (
    <div>
      <div>
        <p className="font-medium">{profile?.name}</p>
        <p className="text-sm text-zinc-500">{profile?.email}</p>
      </div>
      <SignOutButton />
    </div>
  );
}
