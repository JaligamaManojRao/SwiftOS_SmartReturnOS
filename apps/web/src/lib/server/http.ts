import { NextResponse } from "next/server";

export class HttpError extends Error {
    constructor(public status: number, message: string) {
        super(message);
    }
}

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
    try {
        return (await req.json()) as T;
    } catch {
        return null;
    }
}

/** Blocks cross-site form posts: browsers send Origin on cross-origin POST/PATCH. */
export function assertSameOrigin(req: Request) {
    const origin = req.headers.get("origin");
    if (!origin) return;
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    if (new URL(origin).host !== host) throw new HttpError(403, "Cross-origin request blocked");
}

type Handler<C> = (req: Request, ctx: C) => Promise<Response> | Response;

/** Wraps a route handler: turns HttpError into JSON and hides unexpected errors. */
export function route<C = unknown>(handler: Handler<C>): Handler<C> {
    return async (req, ctx) => {
        try {
            if (req.method !== "GET" && req.method !== "HEAD") assertSameOrigin(req);
            return await handler(req, ctx);
        } catch (e) {
            if (e instanceof HttpError) return fail(e.message, e.status);
            console.error(`[api] ${req.method} ${new URL(req.url).pathname}`, e);
            return fail("Something went wrong. Please try again.", 500);
        }
    };
}
