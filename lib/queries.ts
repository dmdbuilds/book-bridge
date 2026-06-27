import "server-only";
import { and, desc, eq, isNull, ne, or } from "drizzle-orm";
import { db } from "@/db";
import {
  books,
  conversations,
  messages,
  users,
  type Book,
  type Conversation,
  type Message,
} from "@/db/schema";
import { DEMO_BOOKS } from "./demo-data";

// ---- Books ----

export async function listBooks(): Promise<Book[]> {
  if (!db) return DEMO_BOOKS;
  return db.select().from(books).orderBy(desc(books.createdAt));
}

export async function getBook(id: string): Promise<Book | null> {
  if (!db) return DEMO_BOOKS.find((b) => b.id === id) ?? null;
  const rows = await db.select().from(books).where(eq(books.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function listMyBooks(ownerId: string): Promise<Book[]> {
  if (!db) return [];
  return db
    .select()
    .from(books)
    .where(eq(books.ownerClerkId, ownerId))
    .orderBy(desc(books.createdAt));
}

// ---- Chat ----

export type InboxItem = {
  conversation: Conversation;
  book: Pick<Book, "id" | "title" | "subject" | "status">;
  counterpartId: string;
  counterpartName: string | null;
  lastMessage: string | null;
  lastAt: Date | null;
  unread: number;
};

export async function listInbox(userId: string): Promise<InboxItem[]> {
  if (!db) return [];

  const rows = await db
    .select({ conversation: conversations, book: books })
    .from(conversations)
    .innerJoin(books, eq(conversations.bookId, books.id))
    .where(
      or(
        eq(conversations.buyerClerkId, userId),
        eq(conversations.sellerClerkId, userId)
      )
    )
    .orderBy(desc(conversations.createdAt));

  const items: InboxItem[] = [];
  for (const { conversation: c, book } of rows) {
    const counterpartId =
      c.buyerClerkId === userId ? c.sellerClerkId : c.buyerClerkId;

    const counterpart = await db
      .select({ name: users.name })
      .from(users)
      .where(eq(users.clerkId, counterpartId))
      .limit(1);

    const last = await db
      .select({ body: messages.body, createdAt: messages.createdAt })
      .from(messages)
      .where(eq(messages.conversationId, c.id))
      .orderBy(desc(messages.createdAt))
      .limit(1);

    const unreadRows = await db
      .select({ id: messages.id })
      .from(messages)
      .where(
        and(
          eq(messages.conversationId, c.id),
          ne(messages.senderClerkId, userId),
          isNull(messages.readAt)
        )
      );

    items.push({
      conversation: c,
      book: {
        id: book.id,
        title: book.title,
        subject: book.subject,
        status: book.status,
      },
      counterpartId,
      counterpartName: counterpart[0]?.name ?? null,
      lastMessage: last[0]?.body ?? null,
      lastAt: last[0]?.createdAt ?? null,
      unread: unreadRows.length,
    });
  }

  // Most recent activity first.
  items.sort(
    (a, b) =>
      (b.lastAt?.getTime() ?? b.conversation.createdAt.getTime()) -
      (a.lastAt?.getTime() ?? a.conversation.createdAt.getTime())
  );
  return items;
}

export type Thread = {
  conversation: Conversation;
  book: Book;
  counterpartId: string;
  counterpartName: string | null;
  messages: Message[];
};

export async function getThread(
  conversationId: string,
  userId: string
): Promise<Thread | null> {
  if (!db) return null;

  const convRows = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, conversationId))
    .limit(1);
  const c = convRows[0];
  if (!c) return null;
  // Only participants may read the thread.
  if (c.buyerClerkId !== userId && c.sellerClerkId !== userId) return null;

  const bookRows = await db
    .select()
    .from(books)
    .where(eq(books.id, c.bookId))
    .limit(1);
  if (!bookRows[0]) return null;

  const counterpartId =
    c.buyerClerkId === userId ? c.sellerClerkId : c.buyerClerkId;
  const counterpart = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.clerkId, counterpartId))
    .limit(1);

  const msgs = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(messages.createdAt);

  return {
    conversation: c,
    book: bookRows[0],
    counterpartId,
    counterpartName: counterpart[0]?.name ?? null,
    messages: msgs,
  };
}

export async function markThreadRead(
  conversationId: string,
  userId: string
): Promise<void> {
  if (!db) return;
  await db
    .update(messages)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(messages.conversationId, conversationId),
        ne(messages.senderClerkId, userId),
        isNull(messages.readAt)
      )
    );
}

export async function countUnread(userId: string): Promise<number> {
  if (!db) return 0;
  const rows = await db
    .select({ id: messages.id })
    .from(messages)
    .innerJoin(conversations, eq(messages.conversationId, conversations.id))
    .where(
      and(
        ne(messages.senderClerkId, userId),
        isNull(messages.readAt),
        or(
          eq(conversations.buyerClerkId, userId),
          eq(conversations.sellerClerkId, userId)
        )
      )
    );
  return rows.length;
}
