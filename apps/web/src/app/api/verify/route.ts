import QRCode from "qrcode";
import { fail, json, readJson } from "@/lib/server/http";
import { getStore, type TicketRecord } from "@/lib/server/store";
import { analyseReturn } from "@/lib/server/analysis";
import { MOCK_ORDERS } from "@/data/mockData";

export const dynamic = "force-dynamic";

const MAX_IMAGE_CHARS = 8_000_000; // ~6MB of binary data

export async function POST(req: Request) {
    const body = await readJson<{ order_id?: string; description?: string; image_base64?: string; product_id?: string; green_choice?: boolean }>(req);
    if (!body) return fail("Invalid JSON body");

    const orderId = String(body.order_id ?? "").trim();
    const description = String(body.description ?? "").trim().slice(0, 1000);
    const image = String(body.image_base64 ?? "");

    if (!orderId) return fail("order_id is required");
    if (!image) return fail("image_base64 is required");
    if (image.length > MAX_IMAGE_CHARS) return fail("Image too large (max ~6MB)", 413);
    if (!/^[A-Za-z0-9+/=\s]+$/.test(image)) return fail("image_base64 is not valid base64");

    const ai = await analyseReturn(description, image);
    const store = getStore();
    const id = "RO-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    const order = MOCK_ORDERS.find((o) => o.id === orderId);
    const product = order?.items[0];

    const ticket: TicketRecord = {
        id,
        order_id: orderId,
        product_id: body.product_id ?? product?.id ?? "unknown",
        status: ai.fraud_risk_score >= 0.7 ? "flagged" : "pending",
        description,
        ai_analysis: ai,
        user_image_data: image,
        product_image_url: product?.image ?? "",
        green_choice: body.green_choice ?? true,
        created_at: new Date().toISOString(),
    };
    store.tickets.unshift(ticket);

    const qrDataUrl = await QRCode.toDataURL(JSON.stringify({ t: id, o: orderId }), { margin: 1, width: 400 });
    const qr_data = qrDataUrl.split(",")[1];

    return json({ id, status: ticket.status, ai_analysis: { ...ai }, qr_data }, 201);
}
