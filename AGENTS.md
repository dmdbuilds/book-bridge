<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# BookBridge — project notes

A school used-book exchange (Next.js 16 App Router + Clerk + Neon/Drizzle +
Vercel Blob + Resend). See `SETUP.md` for provisioning.

## Key conventions
- **Graceful degradation:** the app boots in "demo mode" with no env vars.
  `lib/config.ts` exposes `hasClerk` / `hasDatabase` / `hasBlob` / `hasResend`.
  `db` in `db/index.ts` is `null` without `DATABASE_URL`; queries fall back to
  `lib/demo-data.ts`. `<ClerkProvider>` and `clerkMiddleware` mount only when
  `hasClerk`. Client auth components read `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
  directly (never import server-only config).
- **Clerk v7:** there is **no** `<SignedIn>`/`<SignedOut>`. Use the `useAuth()`
  hook (`isLoaded`, `isSignedIn`). `SignInButton`, `UserButton` still exist.
- **All DB/Blob writes are server-side**, gated by `requireUser()` in
  `lib/auth.ts`. No Postgres RLS — security is server-side.
- **No prices anywhere.** Don't add price fields/UI.
- **Customization** (school name, grades, subjects+colors, conditions) lives in
  `lib/constants.ts`.
- Chat uses **polling** (`/api/conversations/[id]/messages`, every 3s), not realtime.

## After schema changes
Run `npm run db:generate` then `npm run db:push` (needs `.env.local` via
`vercel env pull`).
