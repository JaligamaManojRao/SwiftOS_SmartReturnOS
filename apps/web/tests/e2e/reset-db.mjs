import pg from "pg";

// Start every e2e run from an empty database; the app migrates and seeds on first request.
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
await client.end();
