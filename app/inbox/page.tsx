import Link from "next/link";
import { Inbox as InboxIcon } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { listInbox } from "@/lib/queries";
import { SignInGate } from "@/components/SignInGate";
import { subjectStyle } from "@/lib/constants";

export const dynamic = "force-dynamic";

function timeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

export default async function InboxPage() {
  const user = await getCurrentUser();
  if (!user) return <SignInGate action="see your messages" />;

  const items = await listInbox(user.id);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-serif text-2xl font-bold text-forest">Inbox</h1>

      {items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line bg-paper p-10 text-center">
          <InboxIcon className="mx-auto h-8 w-8 text-muted" />
          <p className="mt-2 font-serif text-lg text-forest">No messages yet.</p>
          <p className="mt-1 text-sm text-muted">
            When you message a lister (or someone messages you), it shows up here.
          </p>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-2">
          {items.map((it) => {
            const s = subjectStyle(it.book.subject);
            return (
              <li key={it.conversation.id}>
                <Link
                  href={`/chat/${it.conversation.id}`}
                  className="book-spine flex items-center gap-3 rounded-xl border border-line bg-paper p-3 pl-4 transition hover:shadow-md"
                  style={{ ["--spine" as string]: s.color }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-semibold text-ink">
                        {it.counterpartName ?? "Parent"}
                      </p>
                      <span className="shrink-0 text-xs text-muted">
                        {it.lastAt ? timeAgo(it.lastAt) : ""}
                      </span>
                    </div>
                    <p className="truncate text-xs text-forest">
                      {it.book.title}
                    </p>
                    <p className="truncate text-sm text-muted">
                      {it.lastMessage ?? "No messages yet"}
                    </p>
                  </div>
                  {it.unread > 0 && (
                    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-clay px-1.5 text-xs font-bold text-white">
                      {it.unread}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
