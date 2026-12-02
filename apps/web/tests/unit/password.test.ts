import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/server/password";

describe("password hashing", () => {
    it("verifies the right password and rejects a wrong one", async () => {
        const hash = await hashPassword("correct horse battery");
        expect(hash.startsWith("scrypt$")).toBe(true);
        expect(await verifyPassword("correct horse battery", hash)).toBe(true);
        expect(await verifyPassword("wrong", hash)).toBe(false);
    });

    it("salts every hash", async () => {
        expect(await hashPassword("same")).not.toBe(await hashPassword("same"));
    });

    it("rejects when there is no stored hash", async () => {
        expect(await verifyPassword("anything", null)).toBe(false);
    });

    it("rejects malformed stored values without throwing", async () => {
        expect(await verifyPassword("x", "not-a-hash")).toBe(false);
        expect(await verifyPassword("x", "bcrypt$a$b")).toBe(false);
    });
});
