import { randomInt } from "node:crypto";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { otpCodes } from "@/db/schema";
import { HttpError } from "./http";
import { sha256 } from "./auth";

const TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const MAX_REQUESTS_PER_WINDOW = 3;

const hashCode = (email: string, code: string) => sha256(`${email}:${code}`);

async function sendEmail(to: string, code: string): Promise<boolean> {
    const key = process.env.RESEND_API_KEY;
    if (!key) return false;
    const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
            from: process.env.MAIL_FROM || "SwiftOS <onboarding@resend.dev>",
            to,
            subject: "Your SwiftOS sign-in code",
            text: `Your sign-in code is ${code}. It expires in ${TTL_MINUTES} minutes. If you didn't ask for it, ignore this email.`,
        }),
        signal: AbortSignal.timeout(10_000),
    });
    return res.ok;
}

/** Creates a one-time code and delivers it. Returns the code only when no email provider is configured outside production. */
export async function issueOtp(db: Db, email: string): Promise<{ devCode?: string }> {
    const since = new Date(Date.now() - TTL_MINUTES * 60_000);
    const [{ n }] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(otpCodes)
        .where(and(eq(otpCodes.email, email), gt(otpCodes.createdAt, since)));
    if (n >= MAX_REQUESTS_PER_WINDOW) throw new HttpError(429, "Too many codes requested. Please wait a few minutes.");

    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    await db.insert(otpCodes).values({
        email,
        codeHash: hashCode(email, code),
        expiresAt: new Date(Date.now() + TTL_MINUTES * 60_000),
    });

    const sent = await sendEmail(email, code).catch(() => false);
    if (sent) return {};
    if (process.env.NODE_ENV === "production") {
        throw new HttpError(503, "We couldn't send your code right now. Please try again shortly.");
    }
    console.info(`[otp] No email provider configured. Code for ${email}: ${code}`);
    return { devCode: code };
}

export async function consumeOtp(db: Db, email: string, code: string): Promise<void> {
    const [latest] = await db
        .select()
        .from(otpCodes)
        .where(and(eq(otpCodes.email, email), eq(otpCodes.consumed, false), gt(otpCodes.expiresAt, new Date())))
        .orderBy(desc(otpCodes.createdAt))
        .limit(1);
    if (!latest || latest.attempts >= MAX_ATTEMPTS) throw new HttpError(401, "That code has expired. Request a new one.");

    if (latest.codeHash !== hashCode(email, code)) {
        await db.update(otpCodes).set({ attempts: latest.attempts + 1 }).where(eq(otpCodes.id, latest.id));
        throw new HttpError(401, "That code isn't right. Check it and try again.");
    }
    await db.update(otpCodes).set({ consumed: true }).where(eq(otpCodes.id, latest.id));
}
