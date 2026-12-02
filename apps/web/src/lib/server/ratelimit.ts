import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { HttpError } from "@/lib/server/http";

type Row = { count: number };

/** Adds one hit to a counter (atomic) and returns the new count. The window restarts once it has expired. */
export async function hit(key: string, windowMs: number): Promise<number> {
    const db = await getDb();
    const res = await db.execute(sql`
        INSERT INTO rate_limits (key, count, reset_at)
        VALUES (${key}, 1, now() + ${windowMs} * interval '1 millisecond')
        ON CONFLICT (key) DO UPDATE SET
            count = CASE WHEN rate_limits.reset_at <= now() THEN 1 ELSE rate_limits.count + 1 END,
            reset_at = CASE WHEN rate_limits.reset_at <= now() THEN now() + ${windowMs} * interval '1 millisecond' ELSE rate_limits.reset_at END
        RETURNING count`);
    return (res.rows[0] as Row).count;
}

/** Current count for a key, ignoring expired windows. */
export async function peek(key: string): Promise<number> {
    const db = await getDb();
    const res = await db.execute(sql`SELECT count FROM rate_limits WHERE key = ${key} AND reset_at > now()`);
    return (res.rows[0] as Row | undefined)?.count ?? 0;
}

export async function clear(key: string): Promise<void> {
    const db = await getDb();
    await db.execute(sql`DELETE FROM rate_limits WHERE key = ${key}`);
}

/** Counts a request and throws 429 once `max` is exceeded within the window. */
export async function limit(key: string, max: number, windowMs: number, message = "Too many requests. Try again in a few minutes."): Promise<void> {
    if ((await hit(key, windowMs)) > max) throw new HttpError(429, message);
}
