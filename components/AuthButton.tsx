"use client";

import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";

// Read the public key directly so this client component never touches
// server-only env. When Clerk isn't connected yet, show a disabled button.
const clerkReady = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export function AuthButton() {
  if (!clerkReady) {
    return (
      <span
        title="Google sign-in turns on once Clerk is connected (see SETUP.md)"
        className="cursor-not-allowed rounded-full border border-line bg-paper px-4 py-1.5 text-sm font-medium text-muted"
      >
        Sign in
      </span>
    );
  }
  return <AuthButtonInner />;
}

function AuthButtonInner() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <span className="h-8 w-16 rounded-full bg-line/50" />;
  }

  return isSignedIn ? (
    <UserButton appearance={{ elements: { avatarBox: "h-8 w-8" } }} />
  ) : (
    <SignInButton mode="modal">
      <button className="rounded-full bg-forest px-4 py-1.5 text-sm font-semibold text-cream transition hover:bg-forest-dark">
        Sign in
      </button>
    </SignInButton>
  );
}
