"use client";

import MessageForm from "./message-form";
import FlagButton from "./flag-button";
import MessageTime from "./message-time";
import { createClient } from "@/lib/supabase/client";
import type { Message } from "@/lib/supabase/types";
import { useRouter } from "next/navigation";
import { Fragment, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";

// Day dividers depend on the user's timezone, so only draw them in the browser
const noop = () => () => {};
function useIsClient() {
  return useSyncExternalStore(noop, () => true, () => false);
}

function dayKey(iso: string) {
  return new Date(iso).toDateString();
}

// "Today", "Yesterday", or "Mon, Nov 3"
function dayLabel(iso: string) {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
  });
}

export default function ChatMessages({
  initialMessages,
  me,
  otherId,
  otherName,
  flaggedIds = [],
}: {
  initialMessages: Message[];
  me: string;
  otherId: string;
  otherName: string;
  flaggedIds?: string[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const flagged = new Set(flaggedIds);
  const listRef = useRef<HTMLUListElement>(null);
  const isClient = useIsClient();
  const router = useRouter();

  const addMessage = useCallback(
    (msg: Message) => {
      setMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
      );
      // Update the inbox on the left (last message, time, unread)
      router.refresh();
    },
    [router],
  );

  const [otherTyping, setOtherTyping] = useState(false);
  const typingChannelRef = useRef<RealtimeChannel | null>(null);
  const sentLastRef = useRef(0);

  // Typing indicator
  useEffect(() => {
    const supabase = createClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let hideTimer: ReturnType<typeof setTimeout>;
    let canceled = false;

    (async () => {
      await supabase.realtime.setAuth();
      if (canceled) return;
      channel = supabase
        .channel(`typing:${[me, otherId].sort().join(":")}`, {
          config: { private: true, broadcast: { self: false } },
        })
        .on("broadcast", { event: "typing" }, () => {
          setOtherTyping(true);
          clearTimeout(hideTimer);
          hideTimer = setTimeout(() => setOtherTyping(false), 2000);
        })
        .subscribe();
      typingChannelRef.current = channel;
    })();

    return () => {
      canceled = true;
      clearTimeout(hideTimer);
      typingChannelRef.current = null;
      if (channel) supabase.removeChannel(channel);
    };
  }, [me, otherId]);

  const sendTyping = () => {
    const now = Date.now();
    if (now - sentLastRef.current < 1000) return;
    sentLastRef.current = now;

    typingChannelRef.current?.send({
      type: "broadcast",
      event: "typing",
    });
  };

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
            if (msg.sender_id === otherId) {
              setOtherTyping(false);
              addMessage(msg);
            }
          },
        )
        .subscribe();
    })();

    return () => {
      canceled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [me, otherId, addMessage]);

  // Keep the newest message in view
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  return (
    <>
      <ul
        ref={listRef}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-zinc-50 px-5 py-4 [scrollbar-width:thin]"
      >
        {messages.length === 0 && (
          <li className="m-auto text-center text-sm text-zinc-500">
            No messages yet. Say hi!
          </li>
        )}
        {messages.map((msg, i) => {
          const mine = msg.sender_id === me;
          const newDay =
            isClient && (i === 0 || dayKey(messages[i - 1].created_at) !== dayKey(msg.created_at));

          return (
            <Fragment key={msg.id}>
              {newDay && (
                <li className="py-1 text-center text-xs font-medium text-zinc-500">
                  {dayLabel(msg.created_at)}
                </li>
              )}

              {msg.removed_at ? (
                // Removed by a moderator, same side as before but no text or flag button
                <li
                  className={`flex max-w-[75%] flex-col gap-1 ${mine ? "items-end self-end" : "items-start self-start"}`}
                >
                  <div className="rounded-xl border border-dashed border-zinc-300 px-4 py-2.5 text-sm text-zinc-500 italic">
                    This message was removed
                  </div>
                  <span className="text-[11px] text-zinc-500">
                    <MessageTime iso={msg.created_at} format="time" />
                  </span>
                </li>
              ) : mine ? (
                <li className="flex max-w-[75%] flex-col items-end gap-1 self-end">
                  <div className="rounded-xl bg-[#0021A5] px-4 py-2.5 text-sm font-semibold break-words whitespace-pre-wrap text-white">
                    {msg.content}
                  </div>
                  <span className="text-[11px] text-zinc-500">
                    <MessageTime iso={msg.created_at} format="time" />
                  </span>
                </li>
              ) : (
                // Only their messages can be flagged
                <li className="group flex max-w-[75%] flex-col items-start gap-1 self-start">
                  <div className="flex items-center gap-1">
                    <div className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm break-words whitespace-pre-wrap text-zinc-900 shadow-sm">
                      {msg.content}
                    </div>
                    <FlagButton messageId={msg.id} flagged={flagged.has(msg.id)} />
                  </div>
                  <span className="text-[11px] text-zinc-500">
                    <MessageTime iso={msg.created_at} format="time" />
                  </span>
                </li>
              )}
            </Fragment>
          );
        })}
      </ul>

      {otherTyping && (
        <div className="bg-zinc-50 px-5 pb-2 text-xs text-zinc-500 italic">
          {otherName} is typing...
        </div>
      )}

      <MessageForm receiverId={otherId} onSent={addMessage} onTyping={sendTyping} />
    </>
  );
}
