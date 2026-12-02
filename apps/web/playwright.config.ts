import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const dbUrl = process.env.DATABASE_URL_TEST;
if (!dbUrl) throw new Error("Set DATABASE_URL_TEST to a throwaway Postgres database before running e2e tests.");

export default defineConfig({
    testDir: "tests/e2e",
    fullyParallel: false,
    workers: 1,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
    timeout: 60_000,
    use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure", screenshot: "only-on-failure" },
    projects: [
        { name: "desktop", use: { ...devices["Desktop Chrome"] } },
        { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
    ],
    webServer: {
        command: `node tests/e2e/reset-db.mjs && npx next dev -p ${PORT}`,
        url: `http://localhost:${PORT}/api/health`,
        reuseExistingServer: false,
        timeout: 120_000,
        env: { DATABASE_URL: dbUrl, UPLOAD_DIR: "./.uploads-e2e", NEXT_DIST_DIR: ".next-e2e", RESEND_API_KEY: "", GEMINI_API_KEY: "", NODE_ENV: "development" },
    },
});
