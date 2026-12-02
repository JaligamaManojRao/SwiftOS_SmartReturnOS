import { beforeEach, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import { hasDb, resetDb } from "../helpers";
import { clear, hit, limit, peek } from "@/lib/server/ratelimit";

describe.skipIf(!hasDb)("rate limiter", () => {
    beforeEach(resetDb);

    it("counts hits and allows exactly `max` before refusing", async () => {
        for (let i = 0; i < 3; i++) await limit("t:a", 3, 60_000);
        await expect(limit("t:a", 3, 60_000)).rejects.toMatchObject({ status: 429 });
    });

    it("keeps separate counters per key", async () => {
        await hit("t:one", 60_000);
        await hit("t:one", 60_000);
        expect(await peek("t:one")).toBe(2);
        expect(await peek("t:two")).toBe(0);
    });

    it("starts a fresh window once the old one has expired", async () => {
        await hit("t:old", 60_000);
        await hit("t:old", 60_000);
        const { getDb } = await import("@/db");
        await (await getDb()).execute(sql`UPDATE rate_limits SET reset_at = now() - interval '1 second' WHERE key = 't:old'`);
        expect(await peek("t:old")).toBe(0);
        expect(await hit("t:old", 60_000)).toBe(1);
    });

    it("is atomic under parallel requests", async () => {
        const counts = await Promise.all(Array.from({ length: 20 }, () => hit("t:par", 60_000)));
        expect([...counts].sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    });

    it("can be cleared", async () => {
        await hit("t:clr", 60_000);
        await clear("t:clr");
        expect(await peek("t:clr")).toBe(0);
    });
});
