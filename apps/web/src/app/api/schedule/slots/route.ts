import { asc, gt } from "drizzle-orm";
import { json, route } from "@/lib/server/http";
import { getDb } from "@/db";
import { slots } from "@/db/schema";
import { requireUser } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

const HOURS = [9, 11, 14];

export const GET = route(async () => {
    await requireUser();
    const db = await getDb();

    // Keep three days of slots available, creating any that are missing.
    const wanted: { time: Date }[] = [];
    for (let day = 1; day <= 3; day++) {
        for (const hour of HOURS) {
            const d = new Date();
            d.setDate(d.getDate() + day);
            d.setHours(hour, 0, 0, 0);
            wanted.push({ time: d });
        }
    }
    await db.insert(slots).values(wanted).onConflictDoNothing();

    const rows = await db.select().from(slots).where(gt(slots.time, new Date())).orderBy(asc(slots.time));
    return json(rows.map((s) => ({ id: String(s.id), time: s.time.toISOString(), is_booked: s.isBooked })));
});
