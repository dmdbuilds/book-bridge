"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { put } from "@vercel/blob";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { books, conversations, messages, users } from "@/db/schema";
import { requireUser, syncUser } from "@/lib/auth";
import { hasBlob, hasDatabase } from "@/lib/config";
import { notifyNewMessage } from "@/lib/email";
import {
  CONDITIONS,
  GRADES,
  SUBJECT_NAMES,
} from "@/lib/constants";

export type FormState = { error?: string };

// ---- Create a listing ----

export async function createBook(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  let user;
  try {
    user = await requireUser();
  } catch {
    return { error: "Please sign in first." };
  }
  if (!hasDatabase || !db) {
    return { error: "The database isn't connected yet (see SETUP.md)." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const author = String(formData.get("author") ?? "").trim();
  const subject = String(formData.get("subject") ?? "").trim();
  const grade = String(formData.get("grade") ?? "").trim();
  const condition = String(formData.get("condition") ?? "").trim();
  const type = String(formData.get("type") ?? "offer").trim();
  const note = String(formData.get("note") ?? "").trim();
  const photo = formData.get("photo");
  const isOffer = type !== "wanted";

  if (!title) return { error: "Please enter the book title." };
  if (!(SUBJECT_NAMES as string[]).includes(subject))
    return { error: "Please choose a subject." };
  if (!(GRADES as readonly string[]).includes(grade))
    return { error: "Please choose a grade." };
  if (!(CONDITIONS as readonly string[]).includes(condition))
    return { error: "Please choose a condition." };

  let photoUrl: string | null = null;
  if (photo instanceof File && photo.size > 0) {
    if (!hasBlob) {
      return { error: "Photo storage isn't connected yet (see SETUP.md)." };
    }
    const ext = (photo.name.split(".").pop() || "jpg").toLowerCase();
    const blob = await put(`books/${crypto.randomUUID()}.${ext}`, photo, {
      access: "public",
    });
    photoUrl = blob.url;
  } else if (isOffer) {
    return { error: "Please add a photo of the book." };
  }

  await syncUser(user);
  await db.insert(books).values({
    title,
    author: author || null,
    subject,
    grade,
    condition,
    type: isOffer ? "offer" : "wanted",
    note: note || null,
    photoUrl,
    ownerClerkId: user.id,
    ownerName: user.name,
  });

  revalidatePath("/");
  revalidatePath("/my-listings");
  redirect("/my-listings");
}

// ---- Manage your listings ----

export async function setBookStatus(
  bookId: string,
  status: "available" | "claimed"
): Promise<void> {
  const user = await requireUser();
  if (!db) return;
  await db
    .update(books)
    .set({ status })
    .where(and(eq(books.id, bookId), eq(books.ownerClerkId, user.id)));
  revalidatePath("/");
  revalidatePath("/my-listings");
}

export async function deleteBook(bookId: string): Promise<void> {
  const user = await requireUser();
  if (!db) return;
  await db
    .delete(books)
    .where(and(eq(books.id, bookId), eq(books.ownerClerkId, user.id)));
  revalidatePath("/");
  revalidatePath("/my-listings");
}

// ---- Chat ----

// Open (or create) a conversation between the current user and a book's owner,
// then send them to the thread.
export async function startConversation(bookId: string): Promise<void> {
  const user = await requireUser();
  if (!db) throw new Error("Chat isn't available until the database is connected.");

  const bookRows = await db
    .select()
    .from(books)
    .where(eq(books.id, bookId))
    .limit(1);
  const book = bookRows[0];
  if (!book) throw new Error("That book no longer exists.");
  if (book.ownerClerkId === user.id) {
    redirect(`/books/${bookId}`); // can't message yourself
  }

  await syncUser(user);

  const existing = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.bookId, bookId),
        eq(conversations.buyerClerkId, user.id)
      )
    )
    .limit(1);

  let conversationId = existing[0]?.id;
  if (!conversationId) {
    const inserted = await db
      .insert(conversations)
      .values({
        bookId,
        buyerClerkId: user.id,
        sellerClerkId: book.ownerClerkId,
      })
      .returning({ id: conversations.id });
    conversationId = inserted[0].id;
  }

  redirect(`/chat/${conversationId}`);
}

export async function sendMessage(
  conversationId: string,
  body: string
): Promise<FormState> {
  const user = await requireUser();
  if (!db) return { error: "Chat isn't available yet." };

  const text = body.trim();
  if (!text) return { error: "Message is empty." };

  const convRows = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, conversationId))
    .limit(1);
  const c = convRows[0];
  if (!c) return { error: "Conversation not found." };
  if (c.buyerClerkId !== user.id && c.sellerClerkId !== user.id) {
    return { error: "You're not part of this conversation." };
  }

  await syncUser(user);
  await db.insert(messages).values({
    conversationId,
    senderClerkId: user.id,
    body: text,
  });

  // Notify the other participant by email (best effort).
  const recipientId =
    c.buyerClerkId === user.id ? c.sellerClerkId : c.buyerClerkId;
  const [recipient] = await db
    .select({ name: users.name, email: users.email })
    .from(users)
    .where(eq(users.clerkId, recipientId))
    .limit(1);
  const [book] = await db
    .select({ title: books.title })
    .from(books)
    .where(eq(books.id, c.bookId))
    .limit(1);

  await notifyNewMessage({
    toEmail: recipient?.email ?? null,
    toName: recipient?.name ?? null,
    fromName: user.name,
    bookTitle: book?.title ?? "a book",
    snippet: text.slice(0, 200),
    conversationId,
  });

  revalidatePath(`/chat/${conversationId}`);
  return {};
}
