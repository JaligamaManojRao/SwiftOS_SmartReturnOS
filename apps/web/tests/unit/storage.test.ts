import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LocalStorage, S3Storage } from "@/lib/server/storage";

describe("LocalStorage", () => {
    const make = () => new LocalStorage(mkdtempSync(path.join(tmpdir(), "swiftos-local-")));

    it("stores, reads back and deletes a file with its content type", async () => {
        const s = make();
        await s.put("tickets/RO-1.png", Buffer.from("hello"), "image/png");
        const got = await s.get("tickets/RO-1.png");
        expect(got?.body.toString()).toBe("hello");
        expect(got?.contentType).toBe("image/png");
        await s.delete("tickets/RO-1.png");
        expect(await s.get("tickets/RO-1.png")).toBeNull();
    });

    it("returns null for a missing file", async () => {
        expect(await make().get("tickets/nope.png")).toBeNull();
    });

    it("refuses keys that escape the upload directory", async () => {
        const s = make();
        await expect(s.put("../escape.txt", Buffer.from("x"), "text/plain")).rejects.toThrow("Invalid storage key");
        await expect(s.get("../../etc/passwd")).rejects.toThrow("Invalid storage key");
        await expect(s.put("/abs/path.txt", Buffer.from("x"), "text/plain")).rejects.toThrow("Invalid storage key");
    });

    it("does not leave stray files outside the root", async () => {
        const root = mkdtempSync(path.join(tmpdir(), "swiftos-local-"));
        await new LocalStorage(root).put("a/b.png", Buffer.from("x"), "image/png");
        expect(readdirSync(path.dirname(root)).filter((f) => f === "b.png")).toHaveLength(0);
    });
});

describe("S3Storage", () => {
    it("sends put, get and delete commands to the bucket", async () => {
        const calls: { name: string; input: any }[] = [];
        const client = {
            send: async (cmd: any) => {
                calls.push({ name: cmd.constructor.name, input: cmd.input });
                if (cmd.constructor.name === "GetObjectCommand") {
                    return { Body: { transformToByteArray: async () => new Uint8Array([104, 105]) }, ContentType: "image/jpeg" };
                }
                return {};
            },
        };
        const s = new S3Storage(client as never, "my-bucket");
        await s.put("k.jpg", Buffer.from("hi"), "image/jpeg");
        const got = await s.get("k.jpg");
        await s.delete("k.jpg");

        expect(got?.body.toString()).toBe("hi");
        expect(got?.contentType).toBe("image/jpeg");
        expect(calls.map((c) => c.name)).toEqual(["PutObjectCommand", "GetObjectCommand", "DeleteObjectCommand"]);
        expect(calls.every((c) => c.input.Bucket === "my-bucket" && c.input.Key === "k.jpg")).toBe(true);
        expect(calls[0].input.ContentType).toBe("image/jpeg");
    });

    it("treats NoSuchKey as missing but rethrows other errors", async () => {
        const missing = new S3Storage({ send: async () => { throw Object.assign(new Error("x"), { name: "NoSuchKey" }); } } as never, "b");
        expect(await missing.get("k")).toBeNull();
        const broken = new S3Storage({ send: async () => { throw Object.assign(new Error("denied"), { name: "AccessDenied" }); } } as never, "b");
        await expect(broken.get("k")).rejects.toThrow("denied");
    });
});
