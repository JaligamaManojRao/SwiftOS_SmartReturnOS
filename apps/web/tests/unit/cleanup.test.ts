import { beforeEach, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import { hasDb, resetDb } from "../helpers";
import { cleanupExpired } from "@/lib/server/cleanup";

describe.skipIf(!hasDb)("cleanup of expired data", () => {
    beforeEach(resetDb);

    it("removes only what can never be used again", async () => {
        const { getDb } = await import("@/db");
        const db = await getDb();
        await db.execute(sql`INSERT INTO otp_codes (email, code_hash, expires_at, created_at) VALUES
            ('old@example.com', 'x', now() - interval '2 days', now() - interval '2 days'),
            ('new@example.com', 'x', now() + interval '5 minutes', now())`);
        await db.execute(sql`INSERT INTO sessions (token_hash, user_id, expires_at)
            SELECT 'expired', id, now() - interval '1 hour' FROM users LIMIT 1`);
        await db.execute(sql`INSERT INTO sessions (token_hash, user_id, expires_at)
            SELECT 'valid', id, now() + interval '1 day' FROM users LIMIT 1`);
        await db.execute(sql`INSERT INTO rate_limits (key, count, reset_at) VALUES
            ('t:expired', 3, now() - interval '1 minute'), ('t:live', 3, now() + interval '1 minute')`);

        expect(await cleanupExpired(db)).toEqual({ otpCodes: 1, sessions: 1, rateLimits: 1 });

        const left = async (table: string, col: string) =>
            (await db.execute(sql.raw(`SELECT ${col} AS v FROM ${table} ORDER BY 1`))).rows.map((r) => (r as { v: string }).v);
        expect(await left("otp_codes", "email")).toEqual(["new@example.com"]);
        expect(await left("sessions", "token_hash")).toEqual(["valid"]);
        expect(await left("rate_limits", "key")).toEqual(["t:live"]);
    });
});
