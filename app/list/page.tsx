import { getCurrentUser } from "@/lib/auth";
import { ListBookForm } from "@/components/ListBookForm";
import { SignInGate } from "@/components/SignInGate";

export const dynamic = "force-dynamic";

export default async function ListPage() {
  const user = await getCurrentUser();
  if (!user) return <SignInGate action="list a book" />;

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-serif text-2xl font-bold text-forest">List a Book</h1>
      <p className="mt-1 text-sm text-muted">
        No prices here — just the book and a way for parents to reach you. You can
        mark it claimed or remove it anytime.
      </p>
      <div className="mt-6">
        <ListBookForm />
      </div>
    </div>
  );
}
