"use client";

import { SignInButton, useAuth } from "@clerk/nextjs";
import { MessageCircle } from "lucide-react";
import { startConversation } from "@/app/actions";

const clerkReady = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const btn =
  "inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-cream transition hover:bg-forest-dark";

export function MessageButton({
  bookId,
  label = "Message lister",
}: {
  bookId: string;
  label?: string;
}) {
  if (!clerkReady) {
    return (
      <span className="block cursor-not-allowed rounded-full border border-line bg-paper px-6 py-3 text-center text-sm text-muted">
        Chat turns on once sign-in is connected (SETUP.md)
      </span>
    );
  }
  return <MessageButtonInner bookId={bookId} label={label} />;
}

function MessageButtonInner({
  bookId,
  label,
}: {
  bookId: string;
  label: string;
}) {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <span className={`${btn} cursor-wait opacity-70`}>
        <MessageCircle className="h-4 w-4" />
        {label}
      </span>
    );
  }

  if (!isSignedIn) {
    return (
      <SignInButton mode="modal">
        <button className={btn}>
          <MessageCircle className="h-4 w-4" />
          Sign in to message
        </button>
      </SignInButton>
    );
  }

  return (
    <form action={startConversation.bind(null, bookId)}>
      <button type="submit" className={btn}>
        <MessageCircle className="h-4 w-4" />
        {label}
      </button>
    </form>
  );
}
