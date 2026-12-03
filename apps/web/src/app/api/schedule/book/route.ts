import { and, eq } from "drizzle-orm";
import { fail, json, readJson, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { slots, tickets } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export const POST = route(async (req) => {
    const user = await requireUser();
    const body = await readJson<{ ticket_id?: string; slot?: string; resolution?: string }>(req);
    const slotTime = body?.slot ? new Date(body.slot) : null;
    if (!body?.ticket_id || !slotTime || Number.isNaN(slotTime.getTime())) return fail("ticket_id and a valid slot are required");

    const resolution = body.resolution === "exchange" || body.resolution === "refund" ? body.resolution : undefined;

    const db = await getDb();
    const [ticket] = await db.select().from(tickets).where(eq(tickets.id, body.ticket_id)).limit(1);
    if (!ticket || (user.role === "customer" && ticket.customerEmail !== user.email)) return fail("Ticket not found", 404);

    const result = await db.transaction(async (tx) => {
        // Atomic claim: only one request can flip a free slot to booked.
        const [claimed] = await tx
            .update(slots)
            .set({ isBooked: true })
            .where(and(eq(slots.time, slotTime), eq(slots.isBooked, false)))
            .returning();
        if (!claimed) return null;
        if (ticket.assignedSlot) {
            await tx.update(slots).set({ isBooked: false }).where(eq(slots.time, ticket.assignedSlot));
        }
        await tx.update(tickets).set({ assignedSlot: claimed.time, ...(resolution ? { resolution } : {}) }).where(eq(tickets.id, ticket.id));
        return claimed;
    });
    if (!result) return fail("That slot is no longer available. Please pick another.", 409);
    return json({ ticket_id: ticket.id, assigned_slot: result.time.toISOString() });
});
