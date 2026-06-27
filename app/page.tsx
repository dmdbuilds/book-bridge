import Link from "next/link";
import { Plus } from "lucide-react";
import { listBooks } from "@/lib/queries";
import { Browse } from "@/components/Browse";
import { SetupBanner } from "@/components/SetupBanner";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function Home() {
  const books = await listBooks();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <SetupBanner />

      <section className="mb-6 flex flex-col gap-4 rounded-2xl border border-line bg-forest p-6 text-cream sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold">{APP_NAME}</h1>
          <p className="mt-1 max-w-md text-cream/80">{APP_TAGLINE}</p>
        </div>
        <Link
          href="/list"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-forest-dark transition hover:bg-gold-dark"
        >
          <Plus className="h-4 w-4" />
          List a Book
        </Link>
      </section>

      <Browse books={books} />
    </div>
  );
}
