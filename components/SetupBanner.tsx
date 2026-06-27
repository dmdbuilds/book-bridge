import { AlertCircle } from "lucide-react";
import {
  hasBlob,
  hasClerk,
  hasDatabase,
  isFullyConfigured,
} from "@/lib/config";

// Shown during setup so it's obvious what's left to connect. Disappears
// automatically once Clerk + Neon + Blob are all wired up.
export function SetupBanner() {
  if (isFullyConfigured) return null;

  const missing = [
    !hasClerk && "Clerk (Google sign-in)",
    !hasDatabase && "Neon (database)",
    !hasBlob && "Vercel Blob (photos)",
  ].filter(Boolean) as string[];

  return (
    <div className="mb-6 rounded-xl border border-gold-dark/40 bg-gold/15 p-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" />
        <div className="text-sm">
          <p className="font-semibold text-ink">
            You&apos;re viewing sample data (demo mode).
          </p>
          <p className="mt-1 text-ink/80">
            Still to connect: {missing.join(", ")}. Follow{" "}
            <span className="font-mono text-xs">SETUP.md</span> in the project to
            finish. Browsing works now; sign-in, listing, and chat turn on once
            these are set.
          </p>
        </div>
      </div>
    </div>
  );
}
