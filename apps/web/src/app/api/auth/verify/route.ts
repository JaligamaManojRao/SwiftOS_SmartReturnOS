import { fail, json, readJson } from "@/lib/server/http";
import { MOCK_USERS } from "@/data/mockData";

export const dynamic = "force-dynamic";

// Demo auth: the one-time password is always 1234. Replace with a real provider before production.
export async function POST(req: Request) {
    const body = await readJson<{ email?: string; otp?: string }>(req);
    const email = String(body?.email ?? "").trim().toLowerCase();
    if (!email) return fail("email is required");
    if (body?.otp !== "1234") return fail("Incorrect verification code", 401);

    const user = MOCK_USERS.find((u) => u.email === email) ?? {
        email,
        tier: 1,
        score: 82,
        name: email.split("@")[0] || "Guest",
        role: "customer",
    };
    return json({ success: true, user });
}
