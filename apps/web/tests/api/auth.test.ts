import { beforeEach, describe, expect, it } from "vitest";
import { call, hasDb, resetDb, signInCustomer, signInStaff, signOutAll } from "../helpers";
import * as otp from "@/app/api/auth/otp/route";
import * as verify from "@/app/api/auth/verify/route";
import * as login from "@/app/api/auth/login/route";
import * as logout from "@/app/api/auth/logout/route";
import * as me from "@/app/api/auth/me/route";

describe.skipIf(!hasDb)("auth", () => {
    beforeEach(resetDb);

    it("reports no user when signed out", async () => {
        expect((await call(me.GET)).data).toEqual({ user: null });
    });

    describe("customer one-time codes", () => {
        it("rejects an invalid email", async () => {
            expect((await call(otp.POST, { body: { email: "nope" } })).status).toBe(400);
        });

        it("signs a customer in with the right code and creates a session", async () => {
            const user = await signInCustomer("user@example.com");
            expect(user).toMatchObject({ email: "user@example.com", role: "customer" });
            expect((await call(me.GET)).data.user.email).toBe("user@example.com");
        });

        it("creates an account for a brand-new email", async () => {
            const user = await signInCustomer("brand.new@example.com");
            expect(user.role).toBe("customer");
            expect(user.name).toBe("brand.new");
        });

        it("rejects a wrong code and does not sign in", async () => {
            await call(otp.POST, { body: { email: "user@example.com" } });
            const res = await call(verify.POST, { body: { email: "user@example.com", otp: "000000" } });
            expect(res.status).toBe(401);
            expect((await call(me.GET)).data.user).toBeNull();
        });

        it("locks a code after five wrong attempts, even if the right one follows", async () => {
            const sent = await call(otp.POST, { body: { email: "user@example.com" } });
            const wrong = sent.data.dev_code === "111111" ? "222222" : "111111";
            for (let i = 0; i < 5; i++) await call(verify.POST, { body: { email: "user@example.com", otp: wrong } });
            const res = await call(verify.POST, { body: { email: "user@example.com", otp: sent.data.dev_code } });
            expect(res.status).toBe(401);
        });

        it("accepts a code only once", async () => {
            const sent = await call(otp.POST, { body: { email: "user@example.com" } });
            const body = { email: "user@example.com", otp: sent.data.dev_code };
            expect((await call(verify.POST, { body })).status).toBe(200);
            signOutAll();
            expect((await call(verify.POST, { body })).status).toBe(401);
        });

        it("rate limits code requests", async () => {
            for (let i = 0; i < 3; i++) expect((await call(otp.POST, { body: { email: "limit@example.com" } })).status).toBe(200);
            expect((await call(otp.POST, { body: { email: "limit@example.com" } })).status).toBe(429);
        });

        it("never lets a code sign in a staff account", async () => {
            const sent = await call(otp.POST, { body: { email: "admin@swiftos.dev" } });
            const res = await call(verify.POST, { body: { email: "admin@swiftos.dev", otp: sent.data.dev_code } });
            expect(res.status).toBe(403);
            expect((await call(me.GET)).data.user).toBeNull();
        });

        it("does not expose the code when an email provider is configured for production", async () => {
            const prev = process.env.NODE_ENV;
            Object.assign(process.env, { NODE_ENV: "production" });
            try {
                const res = await call(otp.POST, { body: { email: "prod@example.com" } });
                expect(res.status).toBe(503);
                expect(JSON.stringify(res.data)).not.toMatch(/\d{6}/);
            } finally {
                Object.assign(process.env, { NODE_ENV: prev });
            }
        });
    });

    describe("staff passwords", () => {
        it("signs staff and admins in", async () => {
            expect((await signInStaff("staff@swiftos.dev")).role).toBe("staff");
            signOutAll();
            expect((await signInStaff("admin@swiftos.dev")).role).toBe("admin");
        });

        it("rejects a wrong password with a generic message", async () => {
            const res = await call(login.POST, { body: { email: "staff@swiftos.dev", password: "nope" } });
            expect(res.status).toBe(401);
            expect(res.data.error).toBe("Email or password is incorrect");
        });

        it("gives the same answer for unknown accounts", async () => {
            const res = await call(login.POST, { body: { email: "ghost@swiftos.dev", password: "nope" } });
            expect(res.status).toBe(401);
            expect(res.data.error).toBe("Email or password is incorrect");
        });

        it("does not let customers sign in through the staff form", async () => {
            const res = await call(login.POST, { body: { email: "user@example.com", password: "swiftos-demo-pass" } });
            expect(res.status).toBe(401);
        });

        it("throttles repeated failures", async () => {
            const body = { email: "throttle@swiftos.dev", password: "bad" };
            for (let i = 0; i < 5; i++) expect((await call(login.POST, { body })).status).toBe(401);
            expect((await call(login.POST, { body })).status).toBe(429);
        });

        it("keeps the throttle in the database and ignores it for other accounts", async () => {
            const { peek } = await import("@/lib/server/ratelimit");
            for (let i = 0; i < 5; i++) await call(login.POST, { body: { email: "kept@swiftos.dev", password: "bad" } });
            expect(await peek("login:kept@swiftos.dev")).toBe(5);
            expect((await call(login.POST, { body: { email: "staff@swiftos.dev", password: "swiftos-demo-pass" } })).status).toBe(200);
        });

        it("resets the failure count after a correct password", async () => {
            const { peek } = await import("@/lib/server/ratelimit");
            await call(login.POST, { body: { email: "staff@swiftos.dev", password: "bad" } });
            expect(await peek("login:staff@swiftos.dev")).toBe(1);
            await call(login.POST, { body: { email: "staff@swiftos.dev", password: "swiftos-demo-pass" } });
            expect(await peek("login:staff@swiftos.dev")).toBe(0);
        });
    });

    it("ends the session on logout", async () => {
        await signInCustomer();
        expect((await call(logout.POST, { body: {} })).status).toBe(200);
        expect((await call(me.GET)).data.user).toBeNull();
    });

    it("blocks cross-origin writes", async () => {
        const res = await call(logout.POST, { body: {}, headers: { origin: "https://evil.example" } });
        expect(res.status).toBe(403);
    });
});
