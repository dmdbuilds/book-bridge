import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getThread } from "@/lib/queries";
import { SignInGate } from "@/components/SignInGate";
import { ChatThread } from "@/components/ChatThread";

export const dynamic = "force-dynamic";

export default async function ChatPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;
  const user = await getCurrentUser();
  if (!user) return <SignInGate action="open your messages" />;

  const thread = await getThread(conversationId, user.id);
  if (!thread) notFound();

  return (
    <ChatThread
      conversationId={conversationId}
      currentUserId={user.id}
      counterpartName={thread.counterpartName ?? "Parent"}
      book={{
        id: thread.book.id,
        title: thread.book.title,
        status: thread.book.status,
      }}
      initialMessages={thread.messages.map((m) => ({
        id: m.id,
        body: m.body,
        senderClerkId: m.senderClerkId,
        createdAt: m.createdAt.toISOString(),
      }))}
    />
  );
}
