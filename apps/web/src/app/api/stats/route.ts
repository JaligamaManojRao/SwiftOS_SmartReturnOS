import { json } from "@/lib/server/http";
import { getStats } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export const GET = () => json(getStats());
