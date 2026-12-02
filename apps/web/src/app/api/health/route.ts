import { sql } from "drizzle-orm";
import { fail, json } from "@/lib/server/http";
import { getDb } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        await (await getDb()).execute(sql`select 1`);
        return json({ status: "ok", service: "swiftos", database: "up", time: new Date().toISOString() });
    } catch (e) {
        console.error("[health] database check failed", e);
        return fail("Database unavailable", 503);
    }
}
