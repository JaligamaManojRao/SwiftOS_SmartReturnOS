import { json, route } from "@/lib/server/http";
import { getSessionUser } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export const GET = route(async () => json({ user: await getSessionUser() }));
