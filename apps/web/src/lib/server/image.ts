export type ImageType = "image/jpeg" | "image/png" | "image/webp";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const EXTENSIONS: Record<ImageType, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const extensionFor = (type: ImageType) => EXTENSIONS[type];

/** Identifies an image by its first bytes, so a renamed .exe or HTML file is rejected. */
export function sniffImageType(buf: Buffer): ImageType | null {
    if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
    if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
    if (buf.length >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "image/webp";
    return null;
}

/** Accepts raw base64 or a data URL. Returns null when it isn't valid base64. */
export function decodeBase64Image(input: string): Buffer | null {
    const raw = input.replace(/^data:[^;]+;base64,/, "").replace(/\s/g, "");
    if (!raw || raw.length % 4 === 1 || !/^[A-Za-z0-9+/]*={0,2}$/.test(raw)) return null;
    return Buffer.from(raw, "base64");
}
