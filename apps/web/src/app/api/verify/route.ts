import QRCode from "qrcode";
import { and, eq } from "drizzle-orm";
import { fail, json, readJson, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { orders, tickets } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import { analyseReturn } from "@/lib/server/analysis";
import { toTicket } from "@/lib/server/mappers";
import type { Product } from "@swiftos/shared";

export const dynamic = "force-dynamic";

const MAX_IMAGE_CHARS = 8_000_000; // ~6MB of binary data

export const POST = route(async (req) => {
    const user = await requireUser("customer");
    const body = await readJson<{ order_id?: string; description?: string; image_base64?: string; product_id?: string }>(req);
    if (!body) return fail("Invalid JSON body");

    const orderId = String(body.order_id ?? "").trim();
    const description = String(body.description ?? "").trim().slice(0, 1000);
    const image = String(body.image_base64 ?? "");

    if (!orderId) return fail("order_id is required");
    if (!image) return fail("image_base64 is required");
    if (image.length > MAX_IMAGE_CHARS) return fail("Image too large (max ~6MB)", 413);
    if (!/^[A-Za-z0-9+/=\s]+$/.test(image)) return fail("image_base64 is not valid base64");

    const db = await getDb();
    const [order] = await db.select().from(orders).where(and(eq(orders.id, orderId), eq(orders.customerEmail, user.email))).limit(1);
    if (!order) return fail("Order not found", 404);
    if (order.status !== "delivered" || order.returnWindowDays <= 0 || order.eligibility === "final-sale") {
        return fail("This order isn't eligible for a return", 409);
    }
    const items = order.items as Product[];
    const product = items.find((p) => p.id === body.product_id) ?? items[0];

    const ai = await analyseReturn(description, image);
    const id = "RO-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    const [ticket] = await db
        .insert(tickets)
        .values({
            id,
            orderId,
            customerEmail: user.email,
            productId: product?.id ?? "unknown",
            status: ai.fraud_risk_score >= 0.7 ? "flagged" : "pending",
            description,
            aiAnalysis: ai,
            userImageData: image,
            productImageUrl: product?.image ?? "",
        })
        .returning();

    const qrDataUrl = await QRCode.toDataURL(JSON.stringify({ t: id, o: orderId }), { margin: 1, width: 400 });
    return json({ id, status: ticket.status, ai_analysis: toTicket(ticket).ai_analysis, qr_data: qrDataUrl.split(",")[1] }, 201);
});
