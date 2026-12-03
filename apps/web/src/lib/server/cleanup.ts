import { sql } from "drizzle-orm";
import type { Db } from "@/db";

/** Deletes data that can never be used again: old sign-in codes, expired sessions and expired rate-limit counters. */
export async function cleanupExpired(db: Db): Promise<{ otpCodes: number; sessions: number; rateLimits: number }> {
    const count = async (query: ReturnType<typeof sql>) => (await db.execute(query)).rowCount ?? 0;
    return {
        otpCodes: await count(sql`DELETE FROM otp_codes WHERE created_at < now() - interval '1 day'`),
        sessions: await count(sql`DELETE FROM sessions WHERE expires_at < now()`),
        rateLimits: await count(sql`DELETE FROM rate_limits WHERE reset_at < now()`),
    };
}
