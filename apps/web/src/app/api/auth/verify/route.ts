import { eq } from "drizzle-orm";
import { fail, json, readJson, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { consumeOtp } from "@/lib/server/otp";
import { createSession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export const POST = route(async (req) => {
    const body = await readJson<{ email?: string; otp?: string }>(req);
    const email = String(body?.email ?? "").trim().toLowerCase();
    const otp = String(body?.otp ?? "").trim();
    if (!email || !/^\d{6}$/.test(otp)) return fail("Enter the 6-digit code we sent you");

    const db = await getDb();
    await consumeOtp(db, email, otp);

    let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user) {
        [user] = await db
            .insert(users)
            .values({ email, name: email.split("@")[0] || "Guest", role: "customer" })
            .onConflictDoUpdate({ target: users.email, set: { email } })
            .returning();
    }
    // Staff and admins sign in with a password; a code alone must never grant elevated access.
    if (user.role !== "customer") return fail("Staff accounts sign in with a password", 403);

    await createSession(user.id);
    return json({ success: true, user: { id: user.id, email: user.email, name: user.name, role: user.role, tier: user.tier, score: user.score } });
});
