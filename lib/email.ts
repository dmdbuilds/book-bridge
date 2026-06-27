import "server-only";
import { Resend } from "resend";
import { hasResend } from "./config";
import { APP_NAME } from "./constants";

export function baseUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

type NewMessageEmail = {
  toEmail: string | null;
  toName: string | null;
  fromName: string;
  bookTitle: string;
  snippet: string;
  conversationId: string;
};

// Best-effort notification. Never throws — a failed email must not block sending.
export async function notifyNewMessage(opts: NewMessageEmail): Promise<void> {
  if (!hasResend || !opts.toEmail) return;
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const from = process.env.EMAIL_FROM || `${APP_NAME} <onboarding@resend.dev>`;
    const url = `${baseUrl()}/chat/${opts.conversationId}`;
    await resend.emails.send({
      from,
      to: opts.toEmail,
      subject: `New message about "${opts.bookTitle}"`,
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto">
          <h2 style="color:#1b4332">${APP_NAME}</h2>
          <p>Hi ${opts.toName ?? "there"},</p>
          <p><strong>${opts.fromName}</strong> sent you a message about
             <strong>${opts.bookTitle}</strong>:</p>
          <blockquote style="border-left:3px solid #e9c46a;padding-left:12px;color:#444">
            ${opts.snippet}
          </blockquote>
          <p><a href="${url}"
                style="display:inline-block;background:#1b4332;color:#f9f3e8;
                       padding:10px 18px;border-radius:999px;text-decoration:none">
             Reply in ${APP_NAME}</a></p>
        </div>`,
    });
  } catch (err) {
    console.error("notifyNewMessage failed:", err);
  }
}
