"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List, Search } from "lucide-react";
import type { Book } from "@/db/schema";
import { CONDITIONS, GRADES, SUBJECT_NAMES } from "@/lib/constants";
import { BookCard } from "./BookCard";

const CONDITION_RANK: Record<string, number> = Object.fromEntries(
  CONDITIONS.map((c, i) => [c, i])
);

type Sort = "newest" | "oldest" | "condition";
type TypeFilter = "all" | "offer" | "wanted";

export function Browse({ books }: { books: Book[] }) {
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState<string>("all");
  const [subject, setSubject] = useState<string>("all");
  const [type, setType] = useState<TypeFilter>("all");
  const [availableOnly, setAvailableOnly] = useState(true);
  const [sort, setSort] = useState<Sort>("newest");
  const [view, setView] = useState<"grid" | "list">("grid");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const out = books.filter((b) => {
      if (availableOnly && b.status !== "available") return false;
      if (grade !== "all" && b.grade !== grade) return false;
      if (subject !== "all" && b.subject !== subject) return false;
      if (type !== "all" && b.type !== type) return false;
      if (q) {
        const hay = `${b.title} ${b.author ?? ""} ${b.subject}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    out.sort((a, b) => {
      if (sort === "condition") {
        return (
          (CONDITION_RANK[a.condition] ?? 99) -
          (CONDITION_RANK[b.condition] ?? 99)
        );
      }
      const at = a.createdAt.getTime();
      const bt = b.createdAt.getTime();
      return sort === "oldest" ? at - bt : bt - at;
    });
    return out;
  }, [books, search, grade, subject, type, availableOnly, sort]);

  const gradeCount = (g: string) =>
    books.filter(
      (b) => (!availableOnly || b.status === "available") && b.grade === g
    ).length;

  return (
    <div>
      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, author, or subject…"
          className="w-full rounded-full border border-line bg-paper py-2.5 pl-10 pr-4 text-sm outline-none focus:border-forest"
        />
      </div>

      {/* Grade chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        <Chip active={grade === "all"} onClick={() => setGrade("all")}>
          All grades
        </Chip>
        {GRADES.map((g) => (
          <Chip key={g} active={grade === g} onClick={() => setGrade(g)}>
            Grade {g}{" "}
            <span className="opacity-60">({gradeCount(g)})</span>
          </Chip>
        ))}
      </div>

      {/* Controls row */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-forest"
        >
          <option value="all">All subjects</option>
          {SUBJECT_NAMES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={type}
          onChange={(e) => setType(e.target.value as TypeFilter)}
          className="rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-forest"
        >
          <option value="all">Offers & requests</option>
          <option value="offer">Giving away / selling</option>
          <option value="wanted">Looking for</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-forest"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="condition">Best condition</option>
        </select>

        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-paper px-3 py-2 text-sm">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="accent-forest"
          />
          Available only
        </label>

        <div className="ml-auto flex items-center gap-1 rounded-lg border border-line bg-paper p-1">
          <button
            onClick={() => setView("grid")}
            aria-label="Grid view"
            className={`rounded p-1.5 ${
              view === "grid" ? "bg-forest/10 text-forest" : "text-muted"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView("list")}
            aria-label="List view"
            className={`rounded p-1.5 ${
              view === "list" ? "bg-forest/10 text-forest" : "text-muted"
            }`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Count */}
      <p className="mt-4 text-sm text-muted">
        {filtered.length} {filtered.length === 1 ? "book" : "books"}
      </p>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-line bg-paper p-10 text-center">
          <p className="font-serif text-lg text-forest">No books match yet.</p>
          <p className="mt-1 text-sm text-muted">
            Try clearing a filter, or be the first to list one.
          </p>
        </div>
      ) : view === "grid" ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((b) => (
            <BookCard key={b.id} book={b} />
          ))}
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {filtered.map((b) => (
            <BookCard key={b.id} book={b} variant="list" />
          ))}
        </div>
      )}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
        active
          ? "bg-forest text-cream"
          : "border border-line bg-paper text-ink/70 hover:border-forest/40"
      }`}
    >
      {children}
    </button>
  );
}
