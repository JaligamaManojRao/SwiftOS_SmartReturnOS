import { describe, expect, it } from "vitest";
import { decodeBase64Image, sniffImageType } from "@/lib/server/image";

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]);
const webp = Buffer.concat([Buffer.from("RIFF"), Buffer.from([0, 0, 0, 0]), Buffer.from("WEBP")]);

describe("sniffImageType", () => {
    it("recognises PNG, JPEG and WEBP by content", () => {
        expect(sniffImageType(png)).toBe("image/png");
        expect(sniffImageType(jpeg)).toBe("image/jpeg");
        expect(sniffImageType(webp)).toBe("image/webp");
    });

    it("rejects other content, whatever it claims to be", () => {
        expect(sniffImageType(Buffer.from("<html><script>alert(1)</script>"))).toBeNull();
        expect(sniffImageType(Buffer.from("GIF89a"))).toBeNull();
        expect(sniffImageType(Buffer.from("MZ\x90\x00"))).toBeNull();
        expect(sniffImageType(Buffer.alloc(0))).toBeNull();
    });

    it("does not read past short buffers", () => {
        expect(sniffImageType(Buffer.from([0x89, 0x50]))).toBeNull();
        expect(sniffImageType(Buffer.from("RIFF"))).toBeNull();
    });
});

describe("decodeBase64Image", () => {
    it("decodes raw base64 and data URLs", () => {
        const b64 = png.toString("base64");
        expect(decodeBase64Image(b64)?.equals(png)).toBe(true);
        expect(decodeBase64Image(`data:image/png;base64,${b64}`)?.equals(png)).toBe(true);
    });

    it("ignores whitespace and rejects invalid input", () => {
        expect(decodeBase64Image(png.toString("base64").replace(/(.{4})/g, "$1\n"))?.equals(png)).toBe(true);
        expect(decodeBase64Image("not base64!!")).toBeNull();
        expect(decodeBase64Image("")).toBeNull();
        expect(decodeBase64Image("A")).toBeNull();
    });
});
