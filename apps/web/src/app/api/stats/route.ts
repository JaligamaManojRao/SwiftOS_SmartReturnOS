import { sql } from "drizzle-orm";
import { json, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { tickets } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import { ADMIN_STATS } from "@swiftos/shared";

export const dynamic = "force-dynamic";

export const GET = route(async () => {
    await requireUser("admin");
    const db = await getDb();
    const [live] = await db
        .select({
            total: sql<number>`count(*)::int`,
            pending: sql<number>`count(*) filter (where status = 'pending')::int`,
            flagged: sql<number>`count(*) filter (where status = 'flagged')::int`,
        })
        .from(tickets);
    return json({ ...ADMIN_STATS, liveTickets: live.total, pendingTickets: live.pending, flaggedTickets: live.flagged });
});
