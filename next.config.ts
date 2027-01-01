import type { NextConfig } from "next";

// CSP volontairement sans nonce (pas de middleware pour en générer un par requête) : Next.js a
// besoin d'un script inline pour l'hydratation, d'où 'unsafe-inline' sur script-src — dégradation
// connue et acceptée pour rester simple ; le reste (frame/connect/object) reste strict. Les seuls
// cadres externes du site : Google Maps (page Contact) et YouTube (vidéo produit).
// 'unsafe-eval' uniquement en dev : React l'utilise pour reconstruire les piles d'appel pendant
// le débogage (Fast Refresh) — jamais nécessaire au site une fois buildé en production.
const isDev = process.env.NODE_ENV !== "production";
// Régies publicitaires (src/lib/track.ts), chargées seulement après accord du visiteur.
const ADS = {
  script: "https://connect.facebook.net https://analytics.tiktok.com https://sc-static.net https://tr.snapchat.com https://s.pinimg.com https://ct.pinterest.com https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com",
  connect: "https://www.facebook.com https://connect.facebook.net https://analytics.tiktok.com https://*.tiktokw.us https://tr.snapchat.com https://tr6.snapchat.com https://sc-static.net https://ct.pinterest.com https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://*.g.doubleclick.net https://www.google.com https://www.googleadservices.com",
  frame: "https://www.facebook.com https://tr.snapchat.com https://ct.pinterest.com https://www.googletagmanager.com https://td.doubleclick.net",
};
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${ADS.script}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  // Supabase : envoi direct des vidéos depuis l'admin et lecture sur les landing pages.
  "media-src 'self' blob: https://*.supabase.co",
  `connect-src 'self' https://*.supabase.co ${ADS.connect}`,
  `frame-src 'self' https://www.google.com https://www.youtube.com https://www.youtube-nocookie.com ${ADS.frame}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://www.facebook.com",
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
