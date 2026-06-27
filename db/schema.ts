import {
  pgTable,
  text,
  uuid,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

// Mirror of Clerk identity, upserted on the first authenticated action.
export const users = pgTable("users", {
  clerkId: text("clerk_id").primaryKey(),
  name: text("name"),
  email: text("email"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const books = pgTable(
  "books",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    author: text("author"),
    subject: text("subject").notNull(),
    grade: text("grade").notNull(),
    condition: text("condition").notNull(),
    // "offer" (giving away / selling) or "wanted" (looking for)
    type: text("type").notNull().default("offer"),
    note: text("note"),
    photoUrl: text("photo_url"),
    // "available" or "claimed"
    status: text("status").notNull().default("available"),
    ownerClerkId: text("owner_clerk_id").notNull(),
    // denormalized so cards/lists don't need a join
    ownerName: text("owner_name"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("books_owner_idx").on(t.ownerClerkId)]
);

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    bookId: uuid("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    buyerClerkId: text("buyer_clerk_id").notNull(),
    sellerClerkId: text("seller_clerk_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex("conv_book_buyer_idx").on(t.bookId, t.buyerClerkId)]
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    senderClerkId: text("sender_clerk_id").notNull(),
    body: text("body").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("messages_conv_idx").on(t.conversationId)]
);

export type Book = typeof books.$inferSelect;
export type NewBook = typeof books.$inferInsert;
export type User = typeof users.$inferSelect;
export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
