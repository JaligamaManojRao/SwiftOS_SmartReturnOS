import { json } from "@/lib/server/http";
import { getStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export function GET() {
    const now = Date.now();
    return json(getStore().slots.filter((s) => new Date(s.time).getTime() > now));
}
