import { fail, json, readJson } from "@/lib/server/http";
import { getStore, type TicketStatus } from "@/lib/server/store";

export const dynamic = "force-dynamic";

const STATUSES: TicketStatus[] = ["pending", "approved", "rejected", "flagged"];

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
    const { id } = await ctx.params;
    const ticket = getStore().tickets.find((t) => t.id === id);
    return ticket ? json(ticket) : fail("Ticket not found", 404);
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
    const { id } = await ctx.params;
    const body = await readJson<{ status?: string }>(req);
    if (!body?.status || !STATUSES.includes(body.status as TicketStatus)) {
        return fail(`status must be one of: ${STATUSES.join(", ")}`);
    }
    const ticket = getStore().tickets.find((t) => t.id === id);
    if (!ticket) return fail("Ticket not found", 404);
    ticket.status = body.status as TicketStatus;
    return json(ticket);
}
