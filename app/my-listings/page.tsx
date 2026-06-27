import Link from "next/link";
import { Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { listMyBooks } from "@/lib/queries";
import { SignInGate } from "@/components/SignInGate";
import { BookCard } from "@/components/BookCard";
import { MyListingControls } from "@/components/MyListingControls";

export const dynamic = "force-dynamic";

export default async function MyListingsPage() {
  const user = await getCurrentUser();
  if (!user) return <SignInGate action="see your listings" />;

  const books = await listMyBooks(user.id);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold text-forest">
          My Listings
        </h1>
        <Link
          href="/list"
          className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-cream hover:bg-forest-dark"
        >
          <Plus className="h-4 w-4" /> New
        </Link>
      </div>

      {books.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line bg-paper p-10 text-center">
          <p className="font-serif text-lg text-forest">No listings yet.</p>
          <p className="mt-1 text-sm text-muted">
            List a book your child has finished with — someone&apos;s looking for
            it.
          </p>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {books.map((b) => (
            <li
              key={b.id}
              className="flex flex-col gap-3 rounded-xl border border-line bg-paper p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <BookCard book={b} variant="list" />
              </div>
              <div className="sm:pl-2">
                <MyListingControls bookId={b.id} status={b.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
