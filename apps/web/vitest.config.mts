import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
    resolve: {
        alias: {
            "@swiftos/shared": path.resolve(import.meta.dirname, "../../packages/shared/src/index.ts"),
            "@": path.resolve(import.meta.dirname, "src"),
        },
    },
    test: {
        environment: "node",
        include: ["tests/unit/**/*.test.ts", "tests/api/**/*.test.ts"],
        setupFiles: ["tests/setup.ts"],
        // API tests share one database, so run files one after another.
        fileParallelism: false,
        testTimeout: 20_000,
        hookTimeout: 30_000,
    },
});
