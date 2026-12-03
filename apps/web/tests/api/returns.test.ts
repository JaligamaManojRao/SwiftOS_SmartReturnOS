import { readdirSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { call, hasDb, PNG_BASE64, resetDb, signInCustomer, signInStaff, signOutAll } from "../helpers";
import * as verify from "@/app/api/verify/route";
import * as slots from "@/app/api/schedule/slots/route";
import * as book from "@/app/api/schedule/book/route";
import * as tickets from "@/app/api/tickets/route";
import * as ticket from "@/app/api/tickets/[id]/route";
import * as image from "@/app/api/tickets/[id]/image/route";
import { setStorage } from "@/lib/server/storage";

/** Inserts plain tickets for the demo customer, for tests about slots rather than about submitting. */
async function makeTickets(n: number): Promise<string[]> {
    const { getDb } = await import("@/db");
    const { tickets } = await import("@/db/schema");
    const ids = Array.from({ length: n }, (_, i) => `RO-TEST${i}`);
    await (await getDb()).insert(tickets).values(
        ids.map((id, i) => ({
            id,
            orderId: `ORD-SLOT-${i}`,
            customerEmail: "user@example.com",
            productId: "p1",
            aiAnalysis: { is_damaged: true, damage_type: "Tear/Rip", fraud_risk_score: 0.1, defect_confidence: 0.9, is_minor: false },
        })),
    );
    return ids;
}

const submit = (extra: Record<string, unknown> = {}) =>
    call(verify.POST, { body: { order_id: "ORD-12345", description: "zipper stuck", image_base64: PNG_BASE64, ...extra } });

describe.skipIf(!hasDb)("return flow", () => {
    beforeEach(async () => {
        setStorage(undefined);
        await resetDb();
    });

    describe("submitting a return", () => {
        it("requires sign-in and a customer account", async () => {
            expect((await submit()).status).toBe(401);
            await signInStaff();
            expect((await submit()).status).toBe(403);
        });

        it("creates a ticket, a QR code and stores the photo outside the database", async () => {
            await signInCustomer();
            const res = await submit();
            expect(res.status).toBe(201);
            expect(res.data.id).toMatch(/^RO-[A-Z0-9]{8}$/);
            expect(res.data.qr_data.length).toBeGreaterThan(100);
            expect(res.data.ai_analysis.damage_type).toBe("Hardware/Stitching");

            const files = readdirSync(`${process.env.UPLOAD_DIR}/tickets`).filter((f) => !f.endsWith(".type"));
            expect(files).toEqual([`${res.data.id}.png`]);
        });

        it("rejects files that are not images even if base64 is valid", async () => {
            await signInCustomer();
            const html = Buffer.from("<html><script>alert(1)</script></html>").toString("base64");
            const res = await submit({ image_base64: html });
            expect(res.status).toBe(400);
            expect(res.data.error).toMatch(/JPG, PNG or WEBP/);
        });

        it("rejects invalid base64, missing photos and missing orders", async () => {
            await signInCustomer();
            expect((await submit({ image_base64: "%%%not base64%%%" })).status).toBe(400);
            expect((await submit({ image_base64: "" })).status).toBe(400);
            expect((await submit({ order_id: "" })).status).toBe(400);
        });

        it("rejects images over 5 MB", async () => {
            await signInCustomer();
            const big = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(5 * 1024 * 1024)]);
            expect((await submit({ image_base64: big.toString("base64") })).status).toBe(413);
        });

        it("limits how many photos one customer can submit in a short time", async () => {
            await signInCustomer();
            for (let i = 0; i < 10; i++) expect((await submit({ order_id: "" })).status).toBe(400);
            const res = await submit();
            expect(res.status).toBe(429);
            expect(res.data.error).toMatch(/wait a few minutes/);
        });

        it("refuses another customer's order", async () => {
            await signInCustomer("nobody@example.com");
            expect((await submit()).status).toBe(404);
        });

        it("refuses orders that are not eligible", async () => {
            await signInCustomer();
            expect((await submit({ order_id: "ORD-55443" })).status).toBe(409);
            expect((await submit({ order_id: "ORD-99887" })).status).toBe(409);
        });
    });

    describe("photos are private", () => {
        it("serves the photo to its owner and to staff with safe headers", async () => {
            await signInCustomer();
            const id = (await submit()).data.id;

            const own = await call(image.GET, { params: { id } });
            expect(own.status).toBe(200);
            expect(own.res.headers.get("content-type")).toBe("image/png");
            expect(own.res.headers.get("x-content-type-options")).toBe("nosniff");
            expect(own.res.headers.get("cache-control")).toContain("private");

            signOutAll();
            await signInStaff();
            expect((await call(image.GET, { params: { id } })).status).toBe(200);
        });

        it("hides the photo from other customers and signed-out visitors", async () => {
            await signInCustomer();
            const id = (await submit()).data.id;

            signOutAll();
            expect((await call(image.GET, { params: { id } })).status).toBe(401);

            await signInCustomer("nobody@example.com");
            expect((await call(image.GET, { params: { id } })).status).toBe(404);
        });

        it("exposes an image URL, never the photo data, in ticket JSON", async () => {
            await signInCustomer();
            const id = (await submit()).data.id;
            signOutAll();
            await signInStaff();
            const t = (await call(ticket.GET, { params: { id } })).data;
            expect(t.image_url).toBe(`/api/tickets/${id}/image`);
            expect(JSON.stringify(t)).not.toContain(PNG_BASE64);
            expect(t).not.toHaveProperty("user_image_data");
        });

        it("returns 404 for a ticket with no photo", async () => {
            await signInStaff();
            expect((await call(image.GET, { params: { id: "TCK-8821" } })).status).toBe(404);
        });
    });

    describe("pickup slots", () => {
        const freeSlot = async () => (await call(slots.GET)).data.find((s: { is_booked: boolean }) => !s.is_booked).time as string;

        it("offers nine upcoming slots", async () => {
            await signInCustomer();
            const res = await call(slots.GET);
            expect(res.data).toHaveLength(9);
            expect(res.data.every((s: { time: string }) => new Date(s.time) > new Date())).toBe(true);
        });

        it("books a slot for your own ticket", async () => {
            await signInCustomer();
            const id = (await submit()).data.id;
            const slot = await freeSlot();
            const res = await call(book.POST, { body: { ticket_id: id, slot } });
            expect(res.status).toBe(200);
            expect(res.data.assigned_slot).toBe(slot);
        });

        it("will not book someone else's ticket", async () => {
            await signInCustomer();
            const id = (await submit()).data.id;
            signOutAll();
            await signInCustomer("nobody@example.com");
            const slot = await freeSlot();
            expect((await call(book.POST, { body: { ticket_id: id, slot } })).status).toBe(404);
        });

        it("rejects a taken slot", async () => {
            await signInCustomer();
            const [a, b] = await makeTickets(2);
            const slot = await freeSlot();
            expect((await call(book.POST, { body: { ticket_id: a, slot } })).status).toBe(200);
            expect((await call(book.POST, { body: { ticket_id: b, slot } })).status).toBe(409);
        });

        it("releases the old slot when a ticket is rebooked", async () => {
            await signInCustomer();
            const id = (await submit()).data.id;
            const all = (await call(slots.GET)).data as { time: string }[];
            await call(book.POST, { body: { ticket_id: id, slot: all[0].time } });
            await call(book.POST, { body: { ticket_id: id, slot: all[1].time } });
            const after = (await call(slots.GET)).data as { time: string; is_booked: boolean }[];
            expect(after.find((s) => s.time === all[0].time)?.is_booked).toBe(false);
            expect(after.find((s) => s.time === all[1].time)?.is_booked).toBe(true);
        });

        it("lets exactly one of many simultaneous requests win a slot", async () => {
            await signInCustomer();
            const ids = await makeTickets(6);
            const slot = await freeSlot();
            const results = await Promise.all(ids.map((id) => call(book.POST, { body: { ticket_id: id, slot } })));
            expect(results.filter((r) => r.status === 200)).toHaveLength(1);
            expect(results.filter((r) => r.status === 409)).toHaveLength(5);
        });

        it("rejects malformed booking requests", async () => {
            await signInCustomer();
            expect((await call(book.POST, { body: {} })).status).toBe(400);
            expect((await call(book.POST, { body: { ticket_id: "x", slot: "not a date" } })).status).toBe(400);
        });
    });

    describe("staff review", () => {
        it("shows new returns to staff, who can approve and flag them", async () => {
            await signInCustomer();
            const id = (await submit()).data.id;
            signOutAll();
            await signInStaff();

            const list = await call(tickets.GET);
            expect(list.data.map((t: { id: string }) => t.id)).toContain(id);
            expect(list.data[0].id).toBe(id);

            const approved = await call(ticket.PATCH, { method: "PATCH", body: { status: "approved" }, params: { id } });
            expect(approved.data.status).toBe("approved");

            const flagged = await call(tickets.GET, { url: "http://localhost/api/tickets?status=flagged" });
            expect(flagged.data.every((t: { status: string }) => t.status === "flagged")).toBe(true);
            const pending = await call(tickets.GET, { url: "http://localhost/api/tickets?status=pending" });
            expect(pending.data.map((t: { id: string }) => t.id)).not.toContain(id);
        });
    });
});

describe.skipIf(!hasDb)("customer emails", () => {
    const sent: { to: string; subject: string }[] = [];
    let original: typeof fetch;

    beforeEach(async () => {
        setStorage(undefined);
        await resetDb();
        sent.length = 0;
        original = globalThis.fetch;
    });

    const decide = async (status: string) => {
        await signInCustomer("user@example.com");
        const id = (await submit()).data.id as string;
        // From here on, mail is "sent" to a stub instead of Resend.
        process.env.RESEND_API_KEY = "re_test";
        globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
            const body = JSON.parse(String(init?.body));
            sent.push({ to: body.to, subject: body.subject });
            return new Response("{}", { status: 200 });
        }) as typeof fetch;
        signOutAll();
        await signInStaff();
        return { id, res: await call(ticket.PATCH, { method: "PATCH", body: { status }, params: { id } }) };
    };

    it("emails the customer once when a return is approved or rejected", async () => {
        try {
            const approved = await decide("approved");
            expect(approved.res.status).toBe(200);
            expect(sent).toEqual([{ to: "user@example.com", subject: `Your return ${approved.id} is approved` }]);
            // Same status again: no second email.
            await call(ticket.PATCH, { method: "PATCH", body: { status: "approved" }, params: { id: approved.id } });
            expect(sent).toHaveLength(1);
            await call(ticket.PATCH, { method: "PATCH", body: { status: "rejected" }, params: { id: approved.id } });
            expect(sent).toHaveLength(2);
            expect(sent[1].subject).toContain("Update on your return");
        } finally {
            globalThis.fetch = original;
            delete process.env.RESEND_API_KEY;
        }
    });

    it("does not email for internal states, and a mail failure does not undo the decision", async () => {
        try {
            const flagged = await decide("flagged");
            expect(flagged.res.status).toBe(200);
            expect(sent).toHaveLength(0);
            globalThis.fetch = (async () => { throw new Error("network down"); }) as typeof fetch;
            const res = await call(ticket.PATCH, { method: "PATCH", body: { status: "approved" }, params: { id: flagged.id } });
            expect(res.status).toBe(200);
            expect(res.data.status).toBe("approved");
        } finally {
            globalThis.fetch = original;
            delete process.env.RESEND_API_KEY;
        }
    });
});
