import { fail, json } from "@/lib/server/http";
import { getOrderHistory } from "@/lib/server/orders";

export const dynamic = "force-dynamic";

export function GET(req: Request) {
    const id = new URL(req.url).searchParams.get("id");
    const orders = getOrderHistory();
    if (!id) return json(orders);
    const order = orders.find((o) => o.id === id);
    return order ? json(order) : fail("Order not found", 404);
}
