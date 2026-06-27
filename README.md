# 📚 BookBridge

A parent-run used-book exchange for a school community. Parents list books their
kids have finished with, browse what others are giving away, and arrange the
handoff via **in-app chat** — no payments, no prices, no phone numbers shared.

Built for Dublin Private School, but scalable to any school / all grades.

## Features

- **Browse** by grade, subject, and availability; search and sort. No login needed.
- **List a book** with a required photo (offers *and* "looking for" requests).
- **Google sign-in** (one tap, via Clerk) to list and chat.
- **In-app chat** between parents, with email notifications on new messages.
- **Manage your listings** — mark claimed or delete anytime.
- Warm "book-spine" design, color-coded by subject. Mobile-first.

## Tech

| | |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Auth | Clerk (Google) |
| Database | Neon Postgres + Drizzle ORM |
| Photos | Vercel Blob |
| Email | Resend |
| Hosting | Vercel (auto-deploy from GitHub) |

## Getting started

See **[SETUP.md](./SETUP.md)** for the full go-live walkthrough (all free tier).

The app runs in **demo mode** with sample data until services are connected, so
you can deploy first and wire things up incrementally.

```bash
npm install
npm run dev          # http://localhost:3000 (demo mode)
```

To go live, connect Neon, Vercel Blob, and Clerk (and optionally Resend) — all
explained step-by-step in SETUP.md.

## Customizing

Almost everything tweakable lives in **`lib/constants.ts`**: school name, grades,
subjects (and their colors), and condition options. Edit, `git push`, done.
