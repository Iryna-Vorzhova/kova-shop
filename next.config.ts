import type { NextConfig } from "next";

// Zdjęcia produktów i awatary z publicznych bucketów Supabase Storage.
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabase ? [new URL(`${supabase}/storage/v1/object/public/**`)] : [],
  },
  // Podstawowe nagłówki bezpieczeństwa (faza 10). Bez pełnego CSP: Stripe (Payment Element, Apple Pay /
  // Google Pay) i skrypty strumieniowania Next.js wymagałyby nonce — frame-ancestors chroni przed osadzaniem.
  // Permissions-Policy nie ogranicza „payment” (Payment Request API w ramce Stripe).
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
