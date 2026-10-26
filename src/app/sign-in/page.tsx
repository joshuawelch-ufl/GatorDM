"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignInPage() {
  const router = useRouter();
  const supabase = createClient();

  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    const { data, error } = isSignUp
      ? await supabase.auth.signUp({
          email,
          password,
          options: { data: { name } }, // saved to profiles.name by the trigger
        })
      : await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (error) return setMessage(error.message);
    // Sign-up with "Confirm email" on returns no session yet
    if (!data.session)
      return setMessage("Check your UF email to confirm your account.");

    router.push("/");
    router.refresh();
  }

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-sm flex-col gap-3"
      >
        <h1 className="text-2xl font-semibold">
          {isSignUp ? "Create your GatorDM account" : "Sign in to GatorDM"}
        </h1>

        {isSignUp && (
          <input
            className="rounded border px-3 py-2"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          className="rounded border px-3 py-2"
          type="email"
          placeholder="you@ufl.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          className="rounded border px-3 py-2"
          type="password"
          placeholder="Password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {message && <p className="text-sm text-red-600">{message}</p>}

        <button
          type="submit"
          disabled={loading}
          className="rounded bg-orange-600 px-3 py-2 font-medium text-white disabled:opacity-50"
        >
          {loading ? "..." : isSignUp ? "Sign up" : "Sign in"}
        </button>

        <button
          type="button"
          className="text-sm text-zinc-500 underline"
          onClick={() => {
            setIsSignUp(!isSignUp);
            setMessage("");
          }}
        >
          {isSignUp ? "Have an account? Sign in" : "Need an account? Sign up"}
        </button>
      </form>
    </main>
  );
}
