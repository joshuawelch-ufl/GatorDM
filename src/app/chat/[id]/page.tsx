import MessageForm from "@/components/message-form";
import { getChat } from "@/lib/supabase/messages";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export default function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto flex h-dvh w-full max-w-2xl flex-col p-6">
      <Suspense fallback={<p className="text-zinc-500">Loading...</p>}>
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

  return (
    <>
      <header className="flex items-center gap-3 border-b pb-3">
        <Link
          href="/"
          className="text-sm text-zinc-500 hover:text-zinc-900 cursor-pointer"
        >
          Back
        </Link>
        <span className="h-8 w-px bg-zinc-200" />
        <div>
          <p className="font-medium">{other.name}</p>
          <p className="text-sm text-zinc-500">{other.email}</p>
        </div>
      </header>

      <ul className="flex flex-1 flex-col gap-2 overflow-y-auto py-4">
        {messages.length === 0 && (
          <li className="text-center text-sm text-zinc-500">
            No messages found.
          </li>
        )}
        {messages.map((msg) => {
          const mine = msg.sender_id === me;
          return (
            <li
              key={msg.id}
              className={`max-w-[75%] rounded-lg px-3 py-2 whitespace-pre-wrap ${mine ? "self-end bg-orange-600 text-white" : "self-start bg-zinc-100"}`}
            >
              {msg.content}
            </li>
          );
        })}
      </ul>

      <MessageForm receiverId={other.id} />
    </>
  );
}
