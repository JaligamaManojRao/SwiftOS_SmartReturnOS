import { eq } from "drizzle-orm";
import { fail, json, readJson, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { tickets, type TicketStatus } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import { notifyDecision } from "@/lib/server/mail";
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
    const db = await getDb();
    const [before] = await db.select({ status: tickets.status }).from(tickets).where(eq(tickets.id, id)).limit(1);
    if (!before) return fail("Ticket not found", 404);
    const [row] = await db.update(tickets).set({ status: body.status as TicketStatus }).where(eq(tickets.id, id)).returning();
    if (!row) return fail("Ticket not found", 404);
    // Only a real change triggers an email, so repeated clicks don't spam the customer.
    if (before.status !== row.status) await notifyDecision(row.customerEmail, row.id, row.status);
    return json(toTicket(row));
});
