import { beforeEach, describe, expect, it } from "vitest";
import { call, hasDb, resetDb, signInCustomer, signInStaff, signOutAll } from "../helpers";
import * as orders from "@/app/api/orders/route";
import * as tickets from "@/app/api/tickets/route";
import * as ticket from "@/app/api/tickets/[id]/route";
import * as stats from "@/app/api/stats/route";
import * as slots from "@/app/api/schedule/slots/route";
import * as health from "@/app/api/health/route";

describe.skipIf(!hasDb)("access control", () => {
    beforeEach(resetDb);

    it("keeps health public and reports the database", async () => {
        const res = await call(health.GET);
        expect(res.status).toBe(200);
        expect(res.data.database).toBe("up");
    });

    it("returns 401 for every protected route when signed out", async () => {
        const params = { id: "TCK-8821" };
        expect((await call(orders.GET)).status).toBe(401);
        expect((await call(tickets.GET)).status).toBe(401);
        expect((await call(ticket.GET, { params })).status).toBe(401);
        expect((await call(ticket.PATCH, { method: "PATCH", body: { status: "approved" }, params })).status).toBe(401);
        expect((await call(stats.GET)).status).toBe(401);
        expect((await call(slots.GET)).status).toBe(401);
    });

    it("returns 403 for customers on staff and admin routes", async () => {
        await signInCustomer();
        const params = { id: "TCK-8821" };
        expect((await call(tickets.GET)).status).toBe(403);
        expect((await call(ticket.GET, { params })).status).toBe(403);
        expect((await call(ticket.PATCH, { method: "PATCH", body: { status: "approved" }, params })).status).toBe(403);
        expect((await call(stats.GET)).status).toBe(403);
    });

    it("lets staff review tickets but not read admin stats", async () => {
        await signInStaff("staff@swiftos.dev");
        expect((await call(tickets.GET)).status).toBe(200);
        expect((await call(stats.GET)).status).toBe(403);
    });

    it("lets admins read stats worked out from the real tickets", async () => {
        await signInStaff("admin@swiftos.dev");
        const res = await call(stats.GET);
        expect(res.status).toBe(200);
        expect(res.data.totalReturns).toBe(1);
        expect(res.data.pendingTickets).toBe(1);
        expect(res.data.monthlyData).toHaveLength(6);
        expect(res.data).not.toHaveProperty("refundsAvoided");
    });

    describe("orders belong to their customer", () => {
        it("shows a customer only their own orders", async () => {
            await signInCustomer("user@example.com");
            const res = await call(orders.GET);
            expect(res.status).toBe(200);
            expect(res.data.map((o: { id: string }) => o.id).sort()).toEqual(["ORD-12345", "ORD-55443", "ORD-99887"]);
            expect(res.data.every((o: { email: string }) => o.email === "user@example.com")).toBe(true);
        });

        it("gives a new customer an empty list", async () => {
            await signInCustomer("nobody@example.com");
            expect((await call(orders.GET)).data).toEqual([]);
        });

        it("hides another customer's order, even by id", async () => {
            await signInCustomer("nobody@example.com");
            expect((await call(orders.GET, { url: "http://localhost/api/orders?id=ORD-12345" })).status).toBe(404);
        });

        it("lets staff look up any order by id", async () => {
            await signInStaff();
            expect((await call(orders.GET, { url: "http://localhost/api/orders?id=ORD-12345" })).status).toBe(200);
        });
    });

    it("rejects an invalid ticket status", async () => {
        await signInStaff();
        const res = await call(ticket.PATCH, { method: "PATCH", body: { status: "deleted" }, params: { id: "TCK-8821" } });
        expect(res.status).toBe(400);
    });

    it("returns 404 for an unknown ticket", async () => {
        await signInStaff();
        expect((await call(ticket.GET, { params: { id: "NOPE" } })).status).toBe(404);
        signOutAll();
    });
});
