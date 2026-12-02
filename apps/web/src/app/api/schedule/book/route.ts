import { fail, json, readJson } from "@/lib/server/http";
import { getStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
    const body = await readJson<{ ticket_id?: string; slot?: string }>(req);
    if (!body?.ticket_id || !body.slot) return fail("ticket_id and slot are required");

    const store = getStore();
    const ticket = store.tickets.find((t) => t.id === body.ticket_id);
    if (!ticket) return fail("Ticket not found", 404);

    const slot = store.slots.find((s) => s.time === body.slot || s.id === body.slot);
    if (!slot) return fail("Slot not found", 404);
    if (slot.is_booked) return fail("Slot already booked", 409);

    // Release a previously booked slot so rebooking does not leak capacity.
    const previous = store.slots.find((s) => s.time === ticket.assigned_slot);
    if (previous) previous.is_booked = false;

    slot.is_booked = true;
    ticket.assigned_slot = slot.time;
    return json({ ticket_id: ticket.id, assigned_slot: slot.time });
}
