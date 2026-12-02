import { json } from "@/lib/server/http";
import { getStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export function GET(req: Request) {
    const status = new URL(req.url).searchParams.get("status");
    const { tickets } = getStore();
    return json(status ? tickets.filter((t) => t.status === status) : tickets);
}
