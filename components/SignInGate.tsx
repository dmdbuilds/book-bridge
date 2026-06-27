"use client";

import { SignInButton } from "@clerk/nextjs";
import { LogIn } from "lucide-react";

const clerkReady = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

// Friendly "please sign in" panel for pages that need a logged-in parent.
export function SignInGate({ action }: { action: string }) {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-forest/10">
        <LogIn className="h-6 w-6 text-forest" />
      </div>
      <h1 className="font-serif text-2xl font-bold text-forest">
        Sign in to {action}
      </h1>
      <p className="mt-2 text-sm text-muted">
        One tap with Google. We only use it to show your name on listings and in
        chat — nothing else.
      </p>
      <div className="mt-6">
        {clerkReady ? (
          <SignInButton mode="modal">
            <button className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-cream hover:bg-forest-dark">
              Continue with Google
            </button>
          </SignInButton>
        ) : (
          <p className="rounded-lg border border-line bg-paper px-4 py-3 text-sm text-muted">
            Google sign-in turns on once Clerk is connected (see SETUP.md).
          </p>
        )}
      </div>
    </div>
  );
}
