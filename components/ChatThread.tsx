"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Send } from "lucide-react";
import { sendMessage } from "@/app/actions";

type Msg = {
  id: string;
  body: string;
  senderClerkId: string;
  createdAt: string;
};

export function ChatThread({
  conversationId,
  currentUserId,
  counterpartName,
  book,
  initialMessages,
}: {
  conversationId: string;
  currentUserId: string;
  counterpartName: string;
  book: { id: string; title: string; status: string };
  initialMessages: Msg[];
}) {
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Poll for new messages (and mark incoming as read) while the thread is open.
  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch(
          `/api/conversations/${conversationId}/messages`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.messages)) setMessages(data.messages);
      } catch {
        /* ignore transient network errors */
      }
    };
    poll();
    const interval = setInterval(poll, 3000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const submit = () => {
    const body = text.trim();
    if (!body) return;
    setError(null);
    setText("");
    // optimistic
    setMessages((m) => [
      ...m,
      {
        id: `tmp-${m.length}`,
        body,
        senderClerkId: currentUserId,
        createdAt: new Date().toISOString(),
      },
    ]);
    startTransition(async () => {
      const res = await sendMessage(conversationId, body);
      if (res?.error) {
        setError(res.error);
        setText(body);
      }
    });
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-2xl flex-col px-4 py-4">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-line pb-3">
        <Link href="/inbox" className="text-muted hover:text-forest">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink">{counterpartName}</p>
          <Link
            href={`/books/${book.id}`}
            className="truncate text-xs text-forest hover:underline"
          >
            About: {book.title}
            {book.status === "claimed" ? " · claimed" : ""}
          </Link>
        </div>
      </div>

      {/* Messages */}
      <div className="thin-scroll flex-1 space-y-2 overflow-y-auto py-4">
        {messages.length === 0 && (
          <p className="mt-8 text-center text-sm text-muted">
            Say hello and ask about the book.
          </p>
        )}
        {messages.map((m) => {
          const mine = m.senderClerkId === currentUserId;
          return (
            <div
              key={m.id}
              className={`flex ${mine ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                  mine
                    ? "rounded-br-sm bg-forest text-cream"
                    : "rounded-bl-sm border border-line bg-paper text-ink"
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                <p
                  className={`mt-0.5 text-[10px] ${
                    mine ? "text-cream/60" : "text-muted"
                  }`}
                >
                  {new Date(m.createdAt).toLocaleTimeString(undefined, {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {error && (
        <p className="pb-1 text-center text-xs text-clay-dark">{error}</p>
      )}

      {/* Composer */}
      <div className="flex items-end gap-2 border-t border-line pt-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          placeholder="Write a message…"
          className="max-h-32 flex-1 resize-none rounded-2xl border border-line bg-paper px-4 py-2.5 text-sm outline-none focus:border-forest"
        />
        <button
          onClick={submit}
          disabled={pending || !text.trim()}
          aria-label="Send"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-cream transition hover:bg-forest-dark disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
