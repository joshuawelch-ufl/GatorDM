"use client";

import MessageForm from "./message-form";
import { createClient } from "@/lib/supabase/client";
import type { Message } from "@/lib/supabase/types";
import { useCallback, useEffect, useRef, useState } from "react";

export default function ChatMessages({
  initialMessages,
  me,
  otherId,
}: {
  initialMessages: Message[];
  me: string;
  otherId: string;
}) {
  const [messages, setMessages] = useState(initialMessages);
  const bottomRef = useRef<HTMLLIElement>(null);

  const addMessage = useCallback((msg: Message) => {
    setMessages((prev) =>
      prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
    );
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let canceled = false;

    (async () => {
      await supabase.realtime.setAuth();
      if (canceled) return;
      channel = supabase
        .channel(`chat:${me}:${otherId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `receiver_id=eq.${me}`,
          },
          (payload) => {
            const msg = payload.new as Message;
            if (msg.sender_id === otherId) addMessage(msg);
          },
        )
        .subscribe();
    })();

    return () => {
      canceled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [me, otherId, addMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <>
      <ul className="flex flex-1 flex-col gap-2 overflow-y-auto py-4 pr-3 [scrollbar-width:thin] [scrollbar-gutter:stable]">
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
        <li ref={bottomRef} aria-hidden></li>
      </ul>

      <MessageForm receiverId={otherId} onSent={addMessage} />
    </>
  );
}
