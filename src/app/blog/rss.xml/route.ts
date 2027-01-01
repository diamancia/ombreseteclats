import { listBlogPosts } from "@/lib/db";
import { siteConfig } from "@/site.config";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const x = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Flux du journal : lecteurs d'actualités et moteurs découvrent ainsi les nouveaux articles.
export async function GET() {
  const posts = await listBlogPosts({ publishedOnly: true }).catch(() => []);
  const items = posts
    .slice(0, 30)
    .map((p) => `<item><title>${x(p.title)}</title><link>${SITE_URL}/blog/${x(p.slug)}</link><guid>${SITE_URL}/blog/${x(p.slug)}</guid><pubDate>${new Date(p.createdAt).toUTCString()}</pubDate><description>${x(p.excerpt || p.content.slice(0, 200))}</description></item>`)
    .join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${x(siteConfig.brand.name)}</title><link>${SITE_URL}/blog</link><description>Le journal de ${x(siteConfig.brand.name)}</description><language>fr</language>${items}</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } }
  );
}
