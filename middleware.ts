import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { hasClerk } from "@/lib/config";

// clerkMiddleware enables auth() in server components/actions. It doesn't lock
// any routes — browsing stays public; pages gate themselves. When Clerk isn't
// configured yet, fall through so the app still serves in demo mode.
export default hasClerk
  ? clerkMiddleware()
  : function middleware() {
      return NextResponse.next();
    };

export const config = {
  matcher: [
    // Skip Next internals and static files unless found in search params.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpg|jpeg|gif|png|svg|ico|webp|avif|ttf|woff2?|map)).*)",
    "/(api|trpc)(.*)",
  ],
};
