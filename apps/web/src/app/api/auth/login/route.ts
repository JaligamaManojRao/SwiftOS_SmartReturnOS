import { eq } from "drizzle-orm";
import { fail, json, readJson, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { verifyPassword } from "@/lib/server/password";
import { createSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

// Per-process throttle: 5 failures per email per 15 minutes.
const failures = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60_000;
const MAX_FAILURES = 5;

export const POST = route(async (req) => {
    const body = await readJson<{ email?: string; password?: string }>(req);
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    if (!email || !password) return fail("Enter your email and password");

    const now = Date.now();
    const entry = failures.get(email);
    if (entry && entry.resetAt > now && entry.count >= MAX_FAILURES) return fail("Too many attempts. Try again in a few minutes.", 429);

    const db = await getDb();
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    const ok = await verifyPassword(password, user?.passwordHash ?? null);

    if (!user || !ok || user.role === "customer") {
        const current = entry && entry.resetAt > now ? entry : { count: 0, resetAt: now + WINDOW_MS };
        failures.set(email, { ...current, count: current.count + 1 });
        return fail("Email or password is incorrect", 401);
    }
    failures.delete(email);
    await createSession(user.id);
    return json({ success: true, user: { id: user.id, email: user.email, name: user.name, role: user.role, tier: user.tier, score: user.score } });
});
