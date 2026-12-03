import QRCode from "qrcode";
import { and, eq, ne } from "drizzle-orm";
import { fail, json, readJson, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { orders, tickets } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";
import { analyseReturn } from "@/lib/server/analysis";
import { decodeBase64Image, extensionFor, MAX_IMAGE_BYTES, sniffImageType } from "@/lib/server/image";
import { limit } from "@/lib/server/ratelimit";
import { getStorage } from "@/lib/server/storage";
import { toTicket } from "@/lib/server/mappers";
import type { Product } from "@swiftos/shared";

export const dynamic = "force-dynamic";

const MAX_IMAGE_CHARS = Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 1024;

export const POST = route(async (req) => {
    const user = await requireUser("customer");
    // Uploads and AI checks cost money: 10 per customer per 10 minutes.
    await limit(`verify:${user.id}`, 10, 10 * 60_000, "You've submitted a lot of photos. Please wait a few minutes and try again.");
    const body = await readJson<{ order_id?: string; description?: string; image_base64?: string; product_id?: string }>(req);
    if (!body) return fail("Invalid JSON body");

    const orderId = String(body.order_id ?? "").trim();
    const description = String(body.description ?? "").trim().slice(0, 1000);
    const image = String(body.image_base64 ?? "");

    if (!orderId) return fail("order_id is required");
    if (!image) return fail("image_base64 is required");
    if (image.length > MAX_IMAGE_CHARS) return fail("Image too large (max 5 MB)", 413);
    const bytes = decodeBase64Image(image);
    if (!bytes) return fail("image_base64 is not valid base64");
    if (bytes.length > MAX_IMAGE_BYTES) return fail("Image too large (max 5 MB)", 413);
    const imageType = sniffImageType(bytes);
    if (!imageType) return fail("Upload a JPG, PNG or WEBP image");

    const db = await getDb();
    const [order] = await db.select().from(orders).where(and(eq(orders.id, orderId), eq(orders.customerEmail, user.email))).limit(1);
    if (!order) return fail("Order not found", 404);
    if (order.status !== "delivered" || order.returnWindowDays <= 0 || order.eligibility === "final-sale") {
        return fail("This order isn't eligible for a return", 409);
    }
    const items = order.items as Product[];
    const product = items.find((p) => p.id === body.product_id) ?? items[0];

    const [existing] = await db
        .select({ id: tickets.id })
        .from(tickets)
        .where(and(eq(tickets.orderId, orderId), eq(tickets.productId, product?.id ?? "unknown"), ne(tickets.status, "rejected")))
        .limit(1);
    if (existing) return fail(`You've already requested a return for this item (${existing.id}).`, 409);

    const ai = await analyseReturn(description, bytes.toString("base64"), imageType);
    const id = "RO-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    const imageKey = `tickets/${id}.${extensionFor(imageType)}`;
    await getStorage().put(imageKey, bytes, imageType);
    const inserted = await db
        .insert(tickets)
        .values({
            id,
            orderId,
            customerEmail: user.email,
            productId: product?.id ?? "unknown",
            status: ai.fraud_risk_score >= 0.7 ? "flagged" : "pending",
            description,
            aiAnalysis: ai,
            imageKey,
            imageType,
            productImageUrl: product?.image ?? "",
        })
        .returning()
        .catch(async (e: unknown) => {
            // Two requests for the same item can race past the check above; the unique index stops the second.
            await getStorage().delete(imageKey).catch(() => { });
            if ((e as { cause?: { code?: string } })?.cause?.code === "23505") return null;
            throw e;
        });
    if (!inserted) return fail("You've already requested a return for this item.", 409);
    const [ticket] = inserted;

    const qrDataUrl = await QRCode.toDataURL(JSON.stringify({ t: id, o: orderId }), { margin: 1, width: 400 });
    return json({ id, status: ticket.status, ai_analysis: toTicket(ticket).ai_analysis, qr_data: qrDataUrl.split(",")[1] }, 201);
});
