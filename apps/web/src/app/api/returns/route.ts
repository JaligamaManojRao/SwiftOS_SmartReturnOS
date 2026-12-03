import { desc, eq } from "drizzle-orm";
import { json, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { orders, tickets } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import type { Product } from "@swiftos/shared";

export const dynamic = "force-dynamic";

/** The signed-in customer's own return requests, newest first. */
export const GET = route(async () => {
    const user = await requireUser("customer");
    const db = await getDb();
    const rows = await db
        .select({ ticket: tickets, items: orders.items })
        .from(tickets)
        .leftJoin(orders, eq(orders.id, tickets.orderId))
        .where(eq(tickets.customerEmail, user.email))
        .orderBy(desc(tickets.createdAt));

    return json(
        rows.map(({ ticket: t, items }) => {
            const product = ((items ?? []) as Product[]).find((p) => p.id === t.productId);
            return {
                id: t.id,
                order_id: t.orderId,
                product_id: t.productId,
                product_name: product?.name ?? "Item",
                product_image_url: t.productImageUrl || product?.image || "",
                status: t.status,
                resolution: t.resolution,
                assigned_slot: t.assignedSlot?.toISOString() ?? null,
                created_at: t.createdAt.toISOString(),
            };
        }),
    );
});
