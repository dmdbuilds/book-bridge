// Detects which backend services have been wired up via env vars.
// This lets the app boot and show the real UI (with demo data) BEFORE
// the user has finished provisioning Neon / Clerk / Blob / Resend.
//
// NEXT_PUBLIC_* vars are readable on the client; the rest are server-only.

export const hasClerk = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.startsWith("pk_")
);

// Server-only checks (don't reference these in client components).
export const hasDatabase = Boolean(process.env.DATABASE_URL);
export const hasBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const hasResend = Boolean(process.env.RESEND_API_KEY);

// True when everything needed for the full live experience is present.
export const isFullyConfigured = hasClerk && hasDatabase && hasBlob;
