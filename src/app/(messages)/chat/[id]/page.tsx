import Avatar from "@/components/avatar";
import ChatMenu from "@/components/chat-menu";
import ChatMessages from "@/components/chat-messages";
import { getChat } from "@/lib/supabase/messages";
import { getFlaggedIds } from "@/lib/supabase/reports";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export default function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    // data-chat tells the layout a chat is open (phones then hide the inbox)
    <div data-chat className="flex min-h-0 flex-1 flex-col">
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center bg-zinc-50 text-sm text-zinc-500">
            Loading...
          </div>
        }
      >
        <Chat params={params} />
      </Suspense>
    </div>
  );
}

async function Chat({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const chat = await getChat(id);

  if (!chat) notFound();

  const { me, other, messages } = chat;

  // Only their messages can be flagged
  const flagged = await getFlaggedIds(
    messages.filter((msg) => msg.sender_id !== me).map((msg) => msg.id),
  );

  return (
    <>
      <header className="flex items-center gap-3 border-b border-zinc-200 px-5 py-3">
        {/* Phones only show one side, so they need a way back to the inbox */}
        <Link
          href="/"
          aria-label="Back to messages"
          className="-ml-2 rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 md:hidden"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden>
            <path
              fillRule="evenodd"
              d="M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z"
              clipRule="evenodd"
            />
          </svg>
        </Link>

        <Avatar id={other.id} name={other.name} />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate font-bold text-zinc-900">{other.name}</p>
            {/* Everyone signed up with an @ufl.edu email */}
            <span className="shrink-0 rounded-full bg-[#E8EBFA] px-2 py-0.5 text-[11px] font-semibold text-[#0021A5]">
              UF Verified
            </span>
          </div>
          {other.major && <p className="truncate text-xs text-zinc-500">{other.major}</p>}
        </div>

        <ChatMenu email={other.email} />
      </header>

      <ChatMessages
        key={other.id}
        initialMessages={messages}
        me={me}
        otherId={other.id}
        otherName={other.name}
        flaggedIds={[...flagged]}
      />
    </>
  );
}
