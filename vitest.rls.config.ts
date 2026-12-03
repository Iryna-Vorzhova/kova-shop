import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

// Testy RLS na prawdziwej bazie: wczytują .env.local (adres, anon, service role).
export default defineConfig({
  test: {
    include: ["supabase/testy/**/*.test.ts"],
    environment: "node",
    env: loadEnv("test", process.cwd(), ""),
    testTimeout: 30_000,
    fileParallelism: false,
  },
});
