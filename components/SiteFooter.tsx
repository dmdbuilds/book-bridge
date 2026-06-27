import { APP_NAME, SCHOOL_NAME } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-cream">
      <div className="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-muted">
        <p>
          {APP_NAME} — a parent-run book exchange for {SCHOOL_NAME}.
        </p>
        <p className="mt-1">
          No payments here. Find a book, message the lister, arrange the rest
          privately.
        </p>
      </div>
    </footer>
  );
}
