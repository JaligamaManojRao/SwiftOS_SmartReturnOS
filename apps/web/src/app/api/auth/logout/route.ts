import { json, route } from "@/lib/server/http";
import { destroySession } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export const POST = route(async () => {
    await destroySession();
    return json({ success: true });
});
