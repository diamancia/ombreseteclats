import type { MetadataRoute } from "next";

// NEXT_PUBLIC_SITE_URL doit être renseignée en production (voir .env.example) pour que les
// liens du sitemap et le canonical OG soient absolus et corrects.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
