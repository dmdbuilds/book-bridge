import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Search } from "lucide-react";
import { getBook } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";
import { subjectStyle } from "@/lib/constants";
import { MessageButton } from "@/components/MessageButton";

export const dynamic = "force-dynamic";

export default async function BookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [book, user] = await Promise.all([getBook(id), getCurrentUser()]);
  if (!book) notFound();

  const s = subjectStyle(book.subject);
  const isOwner = user?.id === book.ownerClerkId;
  const claimed = book.status === "claimed";
  const wanted = book.type === "wanted";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/"
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted hover:text-forest"
      >
        <ArrowLeft className="h-4 w-4" /> Back to browse
      </Link>

      <div className="grid gap-6 md:grid-cols-2">
        <div
          className="book-spine relative aspect-[3/4] overflow-hidden rounded-xl border border-line bg-card"
          style={{ ["--spine" as string]: s.color }}
        >
          {book.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={book.photoUrl}
              alt={book.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${s.tint}, ${s.color}22)`,
              }}
            >
              {wanted ? (
                <Search className="h-12 w-12" style={{ color: s.color }} />
              ) : (
                <BookOpen className="h-12 w-12" style={{ color: s.color }} />
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{ background: s.tint, color: s.color }}
            >
              {book.subject}
            </span>
            <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-xs font-medium text-forest">
              Grade {book.grade}
            </span>
            {wanted && (
              <span className="rounded-full bg-teal/10 px-2.5 py-0.5 text-xs font-medium text-teal">
                Looking for
              </span>
            )}
            {claimed && (
              <span className="rounded-full bg-ink/10 px-2.5 py-0.5 text-xs font-semibold text-ink">
                Claimed
              </span>
            )}
          </div>

          <h1 className="mt-3 font-serif text-2xl font-bold text-ink">
            {book.title}
          </h1>
          {book.author && (
            <p className="mt-0.5 text-muted">{book.author}</p>
          )}

          <dl className="mt-4 space-y-1.5 text-sm">
            <Row label="Condition" value={book.condition} />
            <Row label="Listed by" value={book.ownerName ?? "A parent"} />
            <Row
              label="Posted"
              value={book.createdAt.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            />
          </dl>

          {book.note && (
            <p className="mt-4 rounded-lg border border-line bg-paper p-3 text-sm text-ink/80">
              {book.note}
            </p>
          )}

          <div className="mt-6">
            {isOwner ? (
              <Link
                href="/my-listings"
                className="inline-flex w-full items-center justify-center rounded-full border border-forest px-6 py-3 text-sm font-semibold text-forest hover:bg-forest/5"
              >
                This is your listing — manage it
              </Link>
            ) : claimed ? (
              <p className="rounded-full bg-paper px-6 py-3 text-center text-sm text-muted">
                This book has been claimed.
              </p>
            ) : (
              <MessageButton
                bookId={book.id}
                label={wanted ? "Reply to this request" : "Message lister"}
              />
            )}
            <p className="mt-2 text-center text-xs text-muted">
              You&apos;ll chat inside {`BookBridge`} — no phone numbers shared.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line/60 py-1">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}
