import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getThread, markThreadRead } from "@/lib/queries";

// Polled by the chat view to fetch new messages and mark incoming ones read.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const thread = await getThread(id, user.id);
  if (!thread) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  await markThreadRead(id, user.id);

  return NextResponse.json({
    messages: thread.messages.map((m) => ({
      id: m.id,
      body: m.body,
      senderClerkId: m.senderClerkId,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}
