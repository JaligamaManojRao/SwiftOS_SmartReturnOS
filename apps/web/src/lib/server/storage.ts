import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

export interface StoredObject {
    body: Buffer;
    contentType: string;
}

export interface Storage {
    put(key: string, body: Buffer, contentType: string): Promise<void>;
    get(key: string): Promise<StoredObject | null>;
    delete(key: string): Promise<void>;
}

/** Stores files on local disk. Good for development and single-server deployments with a volume. */
export class LocalStorage implements Storage {
    constructor(private root: string) { }

    private resolve(key: string) {
        const full = path.resolve(this.root, key);
        // Refuse anything that escapes the upload directory (e.g. "../../etc/passwd").
        if (!full.startsWith(path.resolve(this.root) + path.sep)) throw new Error("Invalid storage key");
        return full;
    }

    async put(key: string, body: Buffer, contentType: string) {
        const file = this.resolve(key);
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, body);
        await writeFile(file + ".type", contentType);
    }

    async get(key: string) {
        const file = this.resolve(key);
        try {
            const [body, type] = await Promise.all([readFile(file), readFile(file + ".type", "utf8").catch(() => "application/octet-stream")]);
            return { body, contentType: type };
        } catch (e) {
            if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
            throw e;
        }
    }

    async delete(key: string) {
        const file = this.resolve(key);
        await Promise.all([rm(file, { force: true }), rm(file + ".type", { force: true })]);
    }
}

/** Stores files in any S3-compatible bucket (AWS S3, Cloudflare R2, MinIO, Supabase Storage). */
export class S3Storage implements Storage {
    constructor(private client: Pick<S3Client, "send">, private bucket: string) { }

    async put(key: string, body: Buffer, contentType: string) {
        await this.client.send(new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: body, ContentType: contentType }));
    }

    async get(key: string) {
        try {
            const res = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
            if (!res.Body) return null;
            return { body: Buffer.from(await res.Body.transformToByteArray()), contentType: res.ContentType ?? "application/octet-stream" };
        } catch (e) {
            const err = e as { name?: string; $metadata?: { httpStatusCode?: number } };
            if (err.name === "NoSuchKey" || err.$metadata?.httpStatusCode === 404) return null;
            throw e;
        }
    }

    async delete(key: string) {
        await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
    }
}

const g = globalThis as unknown as { __swiftosStorage?: Storage };

export function getStorage(): Storage {
    if (g.__swiftosStorage) return g.__swiftosStorage;

    if (process.env.STORAGE_DRIVER === "s3") {
        const { S3_BUCKET, S3_REGION, S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_FORCE_PATH_STYLE } = process.env;
        if (!S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
            throw new Error("STORAGE_DRIVER=s3 needs S3_BUCKET, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY.");
        }
        const client = new S3Client({
            region: S3_REGION || "auto",
            endpoint: S3_ENDPOINT || undefined,
            forcePathStyle: S3_FORCE_PATH_STYLE === "true",
            credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
        });
        g.__swiftosStorage = new S3Storage(client, S3_BUCKET);
    } else {
        g.__swiftosStorage = new LocalStorage(process.env.UPLOAD_DIR || path.join(process.cwd(), ".uploads"));
    }
    return g.__swiftosStorage;
}

/** Test hook: swap the storage backend. */
export function setStorage(storage: Storage | undefined) {
    g.__swiftosStorage = storage;
}
