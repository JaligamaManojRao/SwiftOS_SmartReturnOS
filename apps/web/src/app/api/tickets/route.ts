import { desc, eq } from "drizzle-orm";
import { json, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { tickets, type TicketStatus } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import { toTicket } from "@/lib/server/mappers";

export const dynamic = "force-dynamic";

const STATUSES = ["pending", "approved", "rejected", "flagged"];

export const GET = route(async (req) => {
    await requireUser("staff", "admin");
    const status = new URL(req.url).searchParams.get("status");
    const db = await getDb();
    const rows = await db
        .select()
        .from(tickets)
        .where(status && STATUSES.includes(status) ? eq(tickets.status, status as TicketStatus) : undefined)
        .orderBy(desc(tickets.createdAt));
    return json(rows.map(toTicket));
});
