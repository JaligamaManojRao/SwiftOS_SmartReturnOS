import { Pool } from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import * as schema from "./schema";
import { seed } from "./seed";
import { cleanupExpired } from "@/lib/server/cleanup";

export type Db = NodePgDatabase<typeof schema>;

interface DbState {
    pool: Pool;
    db: Db;
    ready: Promise<void>;
}

const g = globalThis as unknown as { __swiftosDb?: DbState };

async function migrate(pool: Pool) {
    const dir = path.join(process.cwd(), "drizzle");
    const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
    const client = await pool.connect();
    try {
        // Serialise concurrent starters (e.g. several instances booting together).
        await client.query("SELECT pg_advisory_lock(727274)");
        await client.query("CREATE TABLE IF NOT EXISTS _migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
        const { rows } = await client.query<{ name: string }>("SELECT name FROM _migrations");
        const applied = new Set(rows.map((r) => r.name));
        for (const file of files) {
            if (applied.has(file)) continue;
            await client.query("BEGIN");
            try {
                await client.query(readFileSync(path.join(dir, file), "utf8"));
                await client.query("INSERT INTO _migrations (name) VALUES ($1)", [file]);
                await client.query("COMMIT");
            } catch (e) {
                await client.query("ROLLBACK");
                throw e;
            }
        }
    } finally {
        await client.query("SELECT pg_advisory_unlock(727274)").catch(() => { });
        client.release();
    }
}

function init(): DbState {
    const url = process.env.DATABASE_URL;
    if (!url) {
        throw new Error("DATABASE_URL is not set. Copy .env.example to .env and start Postgres (docker compose up -d db).");
    }
    const pool = new Pool({ connectionString: url, max: 10 });
    const db = drizzle(pool, { schema });
    const ready = migrate(pool).then(() => seed(db));
    // Tidy up expired rows now and then; the timer never keeps the process alive.
    ready
        .then(() => {
            const tidy = () => cleanupExpired(db).catch((e) => console.error("[cleanup]", e));
            void tidy();
            setInterval(tidy, 6 * 60 * 60_000).unref();
        })
        .catch(() => { });
    // Allow a retry on the next request if the first attempt failed (e.g. DB still booting).
    ready.catch(() => { if (g.__swiftosDb?.ready === ready) g.__swiftosDb = undefined; });
    return { pool, db, ready };
}

/** Returns a migrated, seeded database. Safe to call on every request. */
export async function getDb(): Promise<Db> {
    if (!g.__swiftosDb) g.__swiftosDb = init();
    await g.__swiftosDb.ready;
    return g.__swiftosDb.db;
}

export { schema };
