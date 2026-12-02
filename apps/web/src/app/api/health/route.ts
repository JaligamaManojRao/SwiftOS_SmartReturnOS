import { json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export function GET() {
    return json({ status: "ok", service: "swiftos", time: new Date().toISOString() });
}
