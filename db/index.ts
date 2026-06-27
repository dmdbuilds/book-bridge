import "server-only";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

// `db` is null until DATABASE_URL is set (Neon connected via Vercel).
// Callers fall back to demo data when it's null.
const url = process.env.DATABASE_URL;

export const db = url ? drizzle(neon(url), { schema }) : null;
