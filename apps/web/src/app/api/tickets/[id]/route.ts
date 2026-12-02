import { eq } from "drizzle-orm";
import { fail, json, readJson, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { tickets, type TicketStatus } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import { toTicket } from "@/lib/server/mappers";

export const dynamic = "force-dynamic";

const STATUSES: TicketStatus[] = ["pending", "approved", "rejected", "flagged"];
type Ctx = { params: Promise<{ id: string }> };

export const GET = route<Ctx>(async (_req, ctx) => {
    await requireUser("staff", "admin");
    const { id } = await ctx.params;
    const [row] = await (await getDb()).select().from(tickets).where(eq(tickets.id, id)).limit(1);
    return row ? json(toTicket(row)) : fail("Ticket not found", 404);
});

export const PATCH = route<Ctx>(async (req, ctx) => {
    await requireUser("staff", "admin");
    const { id } = await ctx.params;
    const body = await readJson<{ status?: string }>(req);
    if (!body?.status || !STATUSES.includes(body.status as TicketStatus)) {
        return fail(`status must be one of: ${STATUSES.join(", ")}`);
    }
    const [row] = await (await getDb()).update(tickets).set({ status: body.status as TicketStatus }).where(eq(tickets.id, id)).returning();
    return row ? json(toTicket(row)) : fail("Ticket not found", 404);
});
