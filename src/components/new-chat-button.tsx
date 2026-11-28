"use client";

import Link from "next/link";
import { useState } from "react";

type Profile = {
  id: string;
  name: string;
  email: string;
};

export default function NewChatButton({
  profiles,
}: {
  profiles: Profile[];
}) {
  const [open, setOpen] = useState(false);

  return (
      <> {!open && (
          <button
              type="button"
              onClick={() => setOpen(true)}
          >
              <img src="/New chat button.png" alt="" className="h-6 w-6" />
          </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-chat-title"
            className="w-full max-w-md rounded-lg bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div>
              <button type="button" onClick={() => setOpen(false)}>
                Close
              </button>
            </div>

            {profiles.length === 0 ? (
              <p>No other users are available yet.</p>
            ) : (
              <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto">
                {profiles.map((profile) => (
                  <li key={profile.id}>
                    <Link
                      href={`/chat/${profile.id}`}
                      className="block rounded border p-3 hover:bg-zinc-50"
                    >
                      <span className="font-medium">{profile.name}</span>
                      <span className="block text-sm text-zinc-500">
                        {profile.email}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </>
  );
}