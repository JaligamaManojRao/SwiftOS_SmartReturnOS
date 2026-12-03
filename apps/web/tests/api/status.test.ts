import { beforeEach, describe, expect, it } from "vitest";
import { call, hasDb, PNG_BASE64, resetDb, signInCustomer, signInStaff, signOutAll } from "../helpers";
import * as verify from "@/app/api/verify/route";
import * as book from "@/app/api/schedule/book/route";
import * as slots from "@/app/api/schedule/slots/route";
import * as ticket from "@/app/api/tickets/[id]/route";
import * as orders from "@/app/api/orders/route";
import * as returns from "@/app/api/returns/route";
import * as stats from "@/app/api/stats/route";
import { setStorage } from "@/lib/server/storage";

type Item = { id: string; name: string; price: number };

const items = async (): Promise<Item[]> =>
    (await call(orders.GET, { url: "http://localhost/api/orders?id=ORD-12345" })).data.items;

const submit = (productId: string) =>
    call(verify.POST, { body: { order_id: "ORD-12345", product_id: productId, description: "zipper stuck", image_base64: PNG_BASE64 } });

describe.skipIf(!hasDb)("return status, duplicates and dashboard", () => {
    beforeEach(async () => {
        setStorage(undefined);
        await resetDb();
    });

    describe("one live return per item", () => {
        it("refuses a second request for the same item and names the first", async () => {
            await signInCustomer();
            const [first] = await items();
            const a = await submit(first.id);
            expect(a.status).toBe(201);
            const b = await submit(first.id);
            expect(b.status).toBe(409);
            expect(b.data.error).toContain(a.data.id);
        });

        it("still allows another item from the same order", async () => {
            await signInCustomer();
            const [first, second] = await items();
            expect((await submit(first.id)).status).toBe(201);
            expect((await submit(second.id)).status).toBe(201);
        });

        it("allows a new request once the first one was rejected", async () => {
            await signInCustomer();
            const [first] = await items();
            const a = await submit(first.id);
            signOutAll();
            await signInStaff();
            await call(ticket.PATCH, { method: "PATCH", body: { status: "rejected" }, params: { id: a.data.id } });
            signOutAll();
            await signInCustomer();
            expect((await submit(first.id)).status).toBe(201);
        });

        it("lets exactly one of several simultaneous requests through", async () => {
            await signInCustomer();
            const [first] = await items();
            const results = await Promise.all(Array.from({ length: 5 }, () => submit(first.id)));
            expect(results.filter((r) => r.status === 201)).toHaveLength(1);
            expect(results.filter((r) => r.status === 409)).toHaveLength(4);
            signOutAll();
            await signInStaff();
            const all = await call((await import("@/app/api/tickets/route")).GET);
            expect(all.data.filter((t: { order_id: string }) => t.order_id === "ORD-12345")).toHaveLength(1);
        });
    });

    describe("my returns", () => {
        it("lists only the signed-in customer's returns, with the item name", async () => {
            await signInCustomer();
            const [first] = await items();
            const made = await submit(first.id);
            const mine = await call(returns.GET);
            expect(mine.status).toBe(200);
            expect(mine.data).toHaveLength(1);
            expect(mine.data[0]).toMatchObject({ id: made.data.id, order_id: "ORD-12345", product_name: first.name, status: "pending" });
            expect(JSON.stringify(mine.data)).not.toContain(PNG_BASE64);

            signOutAll();
            await signInCustomer("someone-else@example.com");
            expect((await call(returns.GET)).data).toEqual([]);
        });

        it("is for customers only", async () => {
            expect((await call(returns.GET)).status).toBe(401);
            await signInStaff();
            expect((await call(returns.GET)).status).toBe(403);
        });

        it("shows live returns on the order, but not rejected ones", async () => {
            await signInCustomer();
            const [first] = await items();
            const made = await submit(first.id);
            let order = (await call(orders.GET, { url: "http://localhost/api/orders?id=ORD-12345" })).data;
            expect(order.returns).toEqual([{ id: made.data.id, productId: first.id, status: "pending" }]);

            signOutAll();
            await signInStaff();
            await call(ticket.PATCH, { method: "PATCH", body: { status: "rejected" }, params: { id: made.data.id } });
            signOutAll();
            await signInCustomer();
            order = (await call(orders.GET, { url: "http://localhost/api/orders?id=ORD-12345" })).data;
            expect(order.returns).toEqual([]);
        });
    });

    describe("dashboard numbers", () => {
        it("counts exchanges and the value they keep, and masks customer emails", async () => {
            await signInCustomer();
            const [first] = await items();
            const made = await submit(first.id);
            const free = (await call(slots.GET)).data.find((s: { is_booked: boolean }) => !s.is_booked).time;
            const booked = await call(book.POST, { body: { ticket_id: made.data.id, slot: free, resolution: "exchange" } });
            expect(booked.status).toBe(200);

            signOutAll();
            await signInStaff("admin@swiftos.dev");
            const res = await call(stats.GET);
            expect(res.data.totalReturns).toBe(2);
            expect(res.data.exchangesCount).toBe(1);
            expect(res.data.revenueKept).toBe(first.price);
            expect(res.data.pendingTickets).toBe(2);
            expect(res.data.monthlyData.at(-1)).toMatchObject({ returns: 2, exchanges: 1 });
            expect(JSON.stringify(res.data)).not.toContain("user@example.com");
        });

        it("ignores an invalid resolution value", async () => {
            await signInCustomer();
            const [first] = await items();
            const made = await submit(first.id);
            const free = (await call(slots.GET)).data.find((s: { is_booked: boolean }) => !s.is_booked).time;
            await call(book.POST, { body: { ticket_id: made.data.id, slot: free, resolution: "free-money" } });
            const mine = await call(returns.GET);
            expect(mine.data[0].resolution).toBe("");
        });
    });
});
