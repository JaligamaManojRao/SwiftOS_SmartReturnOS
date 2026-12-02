import { fail, json, readJson, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { issueOtp } from "@/lib/server/otp";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST = route(async (req) => {
    const body = await readJson<{ email?: string }>(req);
    const email = String(body?.email ?? "").trim().toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > 254) return fail("Enter a valid email address");

    const { devCode } = await issueOtp(await getDb(), email);
    return json({ sent: true, ...(devCode ? { dev_code: devCode } : {}) });
});
