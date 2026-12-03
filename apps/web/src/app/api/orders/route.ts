import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { fail, json, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { orders, tickets } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import { toOrder } from "@/lib/server/mappers";

export const dynamic = "force-dynamic";

export const GET = route(async (req) => {
    const user = await requireUser();
    const id = new URL(req.url).searchParams.get("id");
    const db = await getDb();

    // Customers only ever see their own orders; staff can look up any order by id.
    const own = eq(orders.customerEmail, user.email);
    const where = id ? and(eq(orders.id, id), user.role === "customer" ? own : undefined) : user.role === "customer" ? own : undefined;
    const rows = await db.select().from(orders).where(where).orderBy(desc(orders.id));

    // Attach live (not rejected) return requests so the UI can show them and stop duplicates.
    const live = rows.length
        ? await db
              .select({ id: tickets.id, orderId: tickets.orderId, productId: tickets.productId, status: tickets.status })
              .from(tickets)
              .where(and(inArray(tickets.orderId, rows.map((r) => r.id)), ne(tickets.status, "rejected")))
        : [];
    const withReturns = (row: (typeof rows)[number]) =>
        toOrder(row, live.filter((t) => t.orderId === row.id).map((t) => ({ id: t.id, productId: t.productId, status: t.status })));

    if (id) return rows[0] ? json(withReturns(rows[0])) : fail("Order not found", 404);
    return json(rows.map(withReturns));
});
