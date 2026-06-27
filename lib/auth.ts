import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";
import { hasClerk } from "./config";
import { db } from "@/db";
import { users } from "@/db/schema";

export type CurrentUser = {
  id: string;
  name: string;
  email: string | null;
  avatarUrl: string | null;
};

// Returns the signed-in parent, or null when not signed in / Clerk not set up.
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!hasClerk) return null;
  const { userId } = await auth();
  if (!userId) return null;

  const u = await currentUser();
  const name =
    [u?.firstName, u?.lastName].filter(Boolean).join(" ") ||
    u?.username ||
    "Parent";
  const email =
    u?.primaryEmailAddress?.emailAddress ??
    u?.emailAddresses?.[0]?.emailAddress ??
    null;

  return { id: userId, name, email, avatarUrl: u?.imageUrl ?? null };
}

export async function requireUser(): Promise<CurrentUser> {
  const u = await getCurrentUser();
  if (!u) throw new Error("You need to sign in to do that.");
  return u;
}

// Keep a local mirror of the Clerk identity so chat can show names/emails.
export async function syncUser(u: CurrentUser): Promise<void> {
  if (!db) return;
  await db
    .insert(users)
    .values({
      clerkId: u.id,
      name: u.name,
      email: u.email,
      avatarUrl: u.avatarUrl,
    })
    .onConflictDoUpdate({
      target: users.clerkId,
      set: { name: u.name, email: u.email, avatarUrl: u.avatarUrl },
    });
}
