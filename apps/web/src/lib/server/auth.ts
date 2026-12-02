import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { getDb } from "@/db";
import { sessions, users, type Role } from "@/db/schema";
import { HttpError } from "./http";

export const SESSION_COOKIE = "swiftos_session";
const SESSION_DAYS = 7;

export interface SessionUser {
    id: number;
    email: string;
    name: string;
    role: Role;
    tier: number;
    score: number;
}

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export async function createSession(userId: number) {
    const db = await getDb();
    const token = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
    await db.insert(sessions).values({ tokenHash: sha256(token), userId, expiresAt });
    (await cookies()).set(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        expires: expiresAt,
    });
}

export async function destroySession() {
    const jar = await cookies();
    const token = jar.get(SESSION_COOKIE)?.value;
    if (token) {
        const db = await getDb();
        await db.delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
    }
    jar.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const db = await getDb();
    const [row] = await db
        .select({ id: users.id, email: users.email, name: users.name, role: users.role, tier: users.tier, score: users.score })
        .from(sessions)
        .innerJoin(users, eq(users.id, sessions.userId))
        .where(and(eq(sessions.tokenHash, sha256(token)), gt(sessions.expiresAt, new Date())))
        .limit(1);
    return row ?? null;
}

/** Throws 401 when signed out, 403 when the role is not allowed. */
export async function requireUser(...roles: Role[]): Promise<SessionUser> {
    const user = await getSessionUser();
    if (!user) throw new HttpError(401, "Please sign in to continue");
    if (roles.length && !roles.includes(user.role)) throw new HttpError(403, "You don't have access to this");
    return user;
}
