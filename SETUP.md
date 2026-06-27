# BookBridge — Setup & Go-Live Guide

This gets BookBridge from code → a live website parents can use. Everything
below is **free tier**. No coding required — it's clicking through dashboards and
pasting a few values.

The app is built so it **runs in "demo mode" until you connect things**, so you
can deploy first and wire up services one at a time. The yellow banner on the
home page tells you what's still missing and disappears once everything's set.

> **The order that matters:** Deploy first (Vercel) → connect the database
> (Neon) → create the tables → photo storage (Blob) → sign-in (Clerk) →
> email (Resend, optional). Do them top to bottom.

---

## 0. What you'll create accounts for

| Service | What it does | Free? |
|---|---|---|
| **Vercel** | Hosts the site, auto-deploys from GitHub | Yes (Hobby) |
| **Neon** | The database (book listings, messages) | Yes |
| **Vercel Blob** | Stores book photos | Yes |
| **Clerk** | Google sign-in | Yes (10k users) |
| **Resend** | "You got a message" emails (optional) | Yes |

You'll sign in to all of them with the **same Google account** to keep it simple.

---

## 1. Deploy to Vercel (5 min)

The code already lives at `https://github.com/dmdbuilds/book-bridge`.

1. Go to **[vercel.com](https://vercel.com)** → sign up with GitHub.
2. Click **Add New… → Project**.
3. Find **book-bridge** in the list → click **Import**.
4. Leave all settings as-is → click **Deploy**.
5. After ~1 minute you'll get a live URL like
   `https://book-bridge-xxxx.vercel.app`. Open it — you'll see BookBridge in
   **demo mode** with sample books. 🎉

From now on, **every time code is pushed to GitHub, Vercel redeploys
automatically.** No more drag-and-drop.

---

## 2. Connect the database — Neon (5 min)

1. In your Vercel project, open the **Storage** tab.
2. Click **Create Database → Neon (Serverless Postgres)** → follow the prompts
   (pick the region closest to you, e.g. *US West*).
3. When it finishes, Vercel **automatically adds `DATABASE_URL`** to your project.

### Create the tables

The database is empty — we need to create the tables. Easiest way:

1. Open the Neon database (Storage tab → your Neon DB → **Open in Neon** /
   **SQL Editor**).
2. Open the file **`drizzle/0000_romantic_goblin_queen.sql`** from this project,
   copy its entire contents, paste into the Neon SQL editor, and **Run**.

> Prefer the command line? From the project folder run
> `vercel env pull .env.local` then `npm run db:push` — it creates the tables for
> you. (Requires `npm i -g vercel` and `npm install` first.)

---

## 3. Photo storage — Vercel Blob (2 min)

1. Vercel project → **Storage** tab → **Create Database → Blob**.
2. Name it anything (e.g. `book-photos`) → **Create**.
3. Vercel **automatically adds `BLOB_READ_WRITE_TOKEN`**. Done.

---

## 4. Google sign-in — Clerk (5 min)

This is the part that broke last time. With Clerk, there's **no Google Cloud
Console and no callback-URL wiring** — Clerk handles it.

1. Vercel project → **Integrations** (or the **Marketplace**) → search
   **Clerk** → **Add Integration** → connect it to the **book-bridge** project.
   This auto-adds `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.
2. Open the **Clerk dashboard** (clerk.com → your new app).
3. Go to **User & Authentication → Social Connections (SSO)**.
4. Toggle **Google → ON**. For getting started, leave "Use custom credentials"
   **OFF** — Clerk's shared Google credentials work immediately.
5. That's it. Sign-in is a popup; no redirect URLs to configure.

> **Going fully production later:** Clerk will prompt you to create a
> "production instance" and add your real domain. Until then the development
> instance works on your `*.vercel.app` URL.

---

## 5. Email notifications — Resend (optional, 3 min)

Lets parents get an email when someone messages them.

1. Sign up at **[resend.com](https://resend.com)** with Google.
2. **API Keys → Create API Key** → copy it.
3. In Vercel: **Settings → Environment Variables** → add:
   - `RESEND_API_KEY` = the key you copied
4. (Optional) Verify a domain in Resend, then set
   `EMAIL_FROM` = `BookBridge <hello@yourdomain.com>`. Until you do, leave it
   unset — emails send from Resend's shared test address to your own inbox only.

---

## 6. Tell the app its address

1. Vercel → **Settings → Environment Variables** → add:
   - `NEXT_PUBLIC_APP_URL` = your live URL (e.g. `https://book-bridge-xxxx.vercel.app`)
2. Go to the **Deployments** tab → on the latest deployment click the **⋯**
   menu → **Redeploy** (so the new variables take effect).

---

## ✅ You're live

Reload your site — the yellow banner is gone. Now:

- **Browse** works for everyone (no login).
- **Sign in** with Google to **List a Book** (with a photo) and **chat**.
- Test it: list a book, then from a second Google account open it and hit
  **Message lister** — you'll chat in-app and (if Resend is on) get an email.

Share the link with the parent WhatsApp group. 🎓📚

---

## Running it on your own computer (optional, for changes)

```bash
npm install
vercel env pull .env.local   # pulls all the keys from Vercel
npm run db:push              # only needed once, creates tables
npm run dev                  # open http://localhost:3000
```

To change grades, subjects, or the school name, edit **`lib/constants.ts`**,
then `git push` — Vercel redeploys automatically.
