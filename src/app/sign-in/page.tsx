"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";

export default function SignInPage() {
  const router = useRouter();
  const supabase = createClient();

  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [major, setMajor] = useState("");
  const [majorsList, setMajorsList] = useState<{name: string}[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  useEffect(() => {
    async function fetchMajors() {
      const {data} = await supabase
        .from("majors")
        .select("name")
        .order("name");
      if(data) setMajorsList(data);
    }
    fetchMajors();
  }, [supabase]);

  const filteredMajors = majorsList.filter((m) =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Major is only picked when creating an account
    if (isSignUp && !major) {
      setLoading(false);
      return setMessage("Please select a valid major from the dropdown list.")
    }
    if(!email.toLowerCase().endsWith("@ufl.edu")){
      setLoading(false);
      return setMessage("You must use a valid @ufl.edu email address.")
    }
    setMessage("");
    setLoading(true);

    const { data, error } = isSignUp
      ? await supabase.auth.signUp({
          email,
          password,
          options: { data: { name, major } }, // saved to profiles.name by the trigger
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
    <main className="relative flex min-h-screen flex-1 items-center justify-center p-6 overflow-hidden">
      <div className="absolute inset-0 -z-10 grid grid-cols-3">
        <div className="bg-[#FA4616]"></div> {/* UF specific Orange */}
        <div className="bg-white"></div>
        <div className="bg-[#0021A5]"></div> {/* UF specific Blue */}
      </div>
      <div className="absolute top-[15%] flex w-full justify-center sm:top-[10%]">
        {/*The SVG wasnt working so I used a PNG but need to swap later.*/}
        <Image 
          src="/logo.png" 
          alt="GatorDM Logo" 
          width={400} 
          height={120} 
          priority
          className="h-auto w-48 md:w-72"
        />
      </div>

      <form
        onSubmit={handleSubmit}
        // Added bg-white and shadow for readability on overlaps with the orange and blue parts
        className="z-10 flex w-full max-w-sm flex-col gap-4 rounded-xl bg-white p-8 shadow-xl"
      >
        <h1 className="text-center text-2xl font-semibold text-gray-900">
          {isSignUp ? "Create an account" : "Sign in"}
        </h1>

        {isSignUp && (
          <>
            <input
              className="rounded-md border border-gray-300 px-4 py-2.5 outline-none focus:border-[#0021A5] focus:ring-1 focus:ring-[#0021A5]"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <div className="relative">
              <input
                type="text"
                className="w-full rounded-md border border-gray-300 px-4 py-2.5 outline-none focus:border-[#0021A5] focus:ring-1 focus:ring-[#0021A5] text-gray-900"
                placeholder="Search for your Major..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setMajor("");
                  setIsDropdownOpen(true);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                onBlur={() => setIsDropdownOpen(false)}
                required
              />
              {isDropdownOpen && filteredMajors.length > 0 && (
                <ul className="absolute left-0 top-full z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-md border border-gray-300 bg-white py-1 shadow-lg">
                  {filteredMajors.map((m) => (
                    <li
                      key={m.name}
                      onMouseDown={() => {
                        setSearchTerm(m.name);
                        setMajor(m.name);
                        setIsDropdownOpen(false);
                      }}
                      className="cursor-pointer px-4 py-2 text-sm text-gray-900 transition-colors hover:bg-blue-50 hover:text-[#0021A5]"
                    >
                      {m.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}

        <input
          className="rounded-md border border-gray-300 px-4 py-2.5 outline-none focus:border-[#0021A5] focus:ring-1 focus:ring-[#0021A5]"
          type="email"
          placeholder="you@ufl.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          className="rounded-md border border-gray-300 px-4 py-2.5 outline-none focus:border-[#0021A5] focus:ring-1 focus:ring-[#0021A5]"
          type="password"
          placeholder="Password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {message && (
          <p className="text-center text-sm font-medium text-red-600">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-md bg-[#FA4616] px-4 py-2.5 font-medium text-white transition-colors hover:bg-orange-700 disabled:opacity-50"
        >
          {loading ? "..." : isSignUp ? "Sign up" : "Sign in"}
        </button>

        <button
          type="button"
          className="text-sm font-medium text-zinc-500 hover:text-zinc-800"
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