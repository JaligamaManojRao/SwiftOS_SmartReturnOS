import { sql } from "drizzle-orm";
import { cookieJar } from "./setup";

export const hasDb = Boolean(process.env.DATABASE_URL);

export const PNG_BASE64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

type Handler = (req: Request, ctx?: never) => Promise<Response> | Response;

/** Calls a route handler directly with a JSON request. */
export async function call(
    handler: unknown,
    opts: { method?: string; url?: string; body?: unknown; headers?: Record<string, string>; params?: Record<string, string> } = {},
) {
    const { method = opts.body ? "POST" : "GET", url = "http://localhost/api/test", body, headers = {}, params } = opts;
    const req = new Request(url, {
        method,
        headers: { "content-type": "application/json", host: "localhost", ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const res = await (handler as Handler)(req, (params ? { params: Promise.resolve(params) } : undefined) as never);
    const text = await res.text();
    let data: unknown = null;
    try { data = JSON.parse(text); } catch { /* binary or empty */ }
    return { status: res.status, data: data as Record<string, any> & any, res };
}

export const signOutAll = () => cookieJar.clear();

/** Truncates every table (except migration history) and re-seeds demo data. */
export async function resetDb() {
    const { getDb } = await import("@/db");
    const { seed } = await import("@/db/seed");
    const db = await getDb();
    await db.execute(sql`TRUNCATE users, sessions, otp_codes, rate_limits, orders, slots, tickets RESTART IDENTITY CASCADE`);
    await seed(db);
    signOutAll();
}

export async function signInCustomer(email = "user@example.com") {
    const otp = await import("@/app/api/auth/otp/route");
    const verify = await import("@/app/api/auth/verify/route");
    const sent = await call(otp.POST, { body: { email } });
    const res = await call(verify.POST, { body: { email, otp: sent.data.dev_code } });
    if (res.status !== 200) throw new Error(`customer sign-in failed: ${JSON.stringify(res.data)}`);
    return res.data.user;
}

export async function signInStaff(email = "staff@swiftos.dev", password = "swiftos-demo-pass") {
    const login = await import("@/app/api/auth/login/route");
    const res = await call(login.POST, { body: { email, password } });
    if (res.status !== 200) throw new Error(`staff sign-in failed: ${JSON.stringify(res.data)}`);
    return res.data.user;
}
