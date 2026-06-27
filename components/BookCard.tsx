import Link from "next/link";
import { BookOpen, Search } from "lucide-react";
import type { Book } from "@/db/schema";
import { subjectStyle } from "@/lib/constants";

function Cover({ book, className }: { book: Book; className?: string }) {
  const s = subjectStyle(book.subject);
  if (book.photoUrl) {
    return (
      // Plain <img> keeps remote-image config out of the picture (reliability).
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={book.photoUrl}
        alt={book.title}
        loading="lazy"
        className={`h-full w-full object-cover ${className ?? ""}`}
      />
    );
  }
  return (
    <div
      className={`flex h-full w-full items-center justify-center ${className ?? ""}`}
      style={{ background: `linear-gradient(135deg, ${s.tint}, ${s.color}22)` }}
    >
      {book.type === "wanted" ? (
        <Search className="h-8 w-8" style={{ color: s.color }} />
      ) : (
        <BookOpen className="h-8 w-8" style={{ color: s.color }} />
      )}
    </div>
  );
}

function Chips({ book }: { book: Book }) {
  const s = subjectStyle(book.subject);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
        style={{ background: s.tint, color: s.color }}
      >
        {book.subject}
      </span>
      <span className="rounded-full bg-forest/10 px-2 py-0.5 text-[11px] font-medium text-forest">
        Grade {book.grade}
      </span>
      {book.type === "wanted" && (
        <span className="rounded-full bg-teal/10 px-2 py-0.5 text-[11px] font-medium text-teal">
          Wanted
        </span>
      )}
    </div>
  );
}

export function BookCard({
  book,
  variant = "grid",
}: {
  book: Book;
  variant?: "grid" | "list";
}) {
  const s = subjectStyle(book.subject);
  const claimed = book.status === "claimed";

  if (variant === "list") {
    return (
      <Link
        href={`/books/${book.id}`}
        className="book-spine group flex gap-4 rounded-xl border border-line bg-paper p-3 pl-4 transition hover:shadow-md"
        style={{ ["--spine" as string]: s.color }}
      >
        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-md bg-card">
          <Cover book={book} />
          {claimed && <ClaimedOverlay />}
        </div>
        <div className="min-w-0 flex-1">
          <Chips book={book} />
          <h3 className="mt-1 truncate font-serif text-base font-semibold text-ink group-hover:text-forest">
            {book.title}
          </h3>
          {book.author && (
            <p className="truncate text-sm text-muted">{book.author}</p>
          )}
          <p className="mt-0.5 text-xs text-muted">Condition: {book.condition}</p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/books/${book.id}`}
      className="book-spine group flex flex-col overflow-hidden rounded-xl border border-line bg-paper transition hover:-translate-y-0.5 hover:shadow-md"
      style={{ ["--spine" as string]: s.color }}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-card">
        <Cover book={book} />
        {claimed && <ClaimedOverlay />}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3 pl-4">
        <Chips book={book} />
        <h3 className="mt-1 line-clamp-2 font-serif text-base font-semibold leading-snug text-ink group-hover:text-forest">
          {book.title}
        </h3>
        {book.author && (
          <p className="line-clamp-1 text-sm text-muted">{book.author}</p>
        )}
        <p className="mt-auto pt-1 text-xs text-muted">
          Condition: {book.condition}
        </p>
      </div>
    </Link>
  );
}

function ClaimedOverlay() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-ink/45">
      <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold uppercase tracking-wide text-forest">
        Claimed
      </span>
    </div>
  );
}
