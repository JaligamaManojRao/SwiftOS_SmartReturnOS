import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { vi } from "vitest";

// Never touch a developer's real database: tests use DATABASE_URL_TEST only.
if (process.env.DATABASE_URL_TEST) process.env.DATABASE_URL = process.env.DATABASE_URL_TEST;
else delete process.env.DATABASE_URL;

process.env.UPLOAD_DIR = mkdtempSync(path.join(tmpdir(), "swiftos-uploads-"));
delete process.env.RESEND_API_KEY;
delete process.env.GEMINI_API_KEY;
delete process.env.STORAGE_DRIVER;
Object.assign(process.env, { NODE_ENV: "test" });

// next/headers only works inside a request; give route handlers an in-memory cookie jar instead.
export const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
    cookies: async () => ({
        get: (name: string) => (cookieJar.has(name) ? { name, value: cookieJar.get(name)! } : undefined),
        set: (name: string, value: string) => { cookieJar.set(name, value); },
        delete: (name: string) => { cookieJar.delete(name); },
    }),
}));
