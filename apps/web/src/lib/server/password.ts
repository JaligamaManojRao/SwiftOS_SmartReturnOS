import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const KEY_LEN = 64;

const derive = (password: string, salt: Buffer) =>
    new Promise<Buffer>((resolve, reject) =>
        scrypt(password, salt, KEY_LEN, { N: 16384, r: 8, p: 1 }, (err, key) => (err ? reject(err) : resolve(key))));

export async function hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16);
    return `scrypt$${salt.toString("base64")}$${(await derive(password, salt)).toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
    // Run a derivation even for unknown users so timing does not reveal which emails exist.
    const [scheme, saltB64, hashB64] = (stored ?? "scrypt$AAAAAAAAAAAAAAAAAAAAAA==$AA==").split("$");
    const expected = Buffer.from(hashB64 ?? "", "base64");
    const actual = await derive(password, Buffer.from(saltB64 ?? "", "base64"));
    return Boolean(stored) && scheme === "scrypt" && expected.length === actual.length && timingSafeEqual(expected, actual);
}
