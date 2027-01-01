import type { NextConfig } from "next";

// CSP volontairement sans nonce (pas de middleware pour en générer un par requête) : Next.js a
// besoin d'un script inline pour l'hydratation, d'où 'unsafe-inline' sur script-src — dégradation
// connue et acceptée pour rester simple ; le reste (frame/connect/object) reste strict. Les seuls
// cadres externes du site : Google Maps (page Contact) et YouTube (vidéo produit).
// 'unsafe-eval' uniquement en dev : React l'utilise pour reconstruire les piles d'appel pendant
// le débogage (Fast Refresh) — jamais nécessaire au site une fois buildé en production.
const isDev = process.env.NODE_ENV !== "production";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'self' https://www.google.com https://www.youtube.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  async redirects() {
    return [
      // Ancienne page À propos, fusionnée dans l'accueil — évite un 404 sur les liens existants.
      { source: "/a-propos", destination: "/#a-propos", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
