import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Cart from "@/components/Cart";
import ContactButton from "@/components/ContactButton";
import { listBlogPosts, getSettings } from "@/lib/db";
import { siteConfig } from "@/site.config";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const [posts, settingsDoc] = await Promise.all([listBlogPosts({ publishedOnly: true }), getSettings()]);
  const settings: any = settingsDoc || {};

  return (
    <>
      <Navbar
        brandName={settings.brandName}
        navLinks={settings.navLinks}
        announcements={settings.announcements}
        socialLinks={settings.socialLinks}
        address={settings.address}
        categoryBubbles={settings.categoryBubbles}
      />
      <Cart />
      <main className="min-h-screen bg-[var(--background)] py-10">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-10 flex flex-col items-center">
            <h1 className="font-serif text-5xl tracking-wider">BLOG</h1>
            <div className="mt-3 h-px w-16 bg-[var(--primary)]" />
          </div>

          {posts.length === 0 ? (
            <p className="py-14 text-center text-[var(--foreground)]/60">Aucun article pour l&apos;instant.</p>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <Link
                  key={p._id}
                  href={`/blog/${p.slug}`}
                  className="group overflow-hidden rounded-lg bg-[var(--muted)] shadow-sm transition-shadow hover:shadow-lg"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-gradient-to-br from-[var(--accent)] to-white">
                    {p.images?.[0] ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={p.images[0]} alt={p.title} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                    ) : null}
                  </div>
                  <div className="p-5">
                    <p className="mb-1 text-[10px] uppercase tracking-wider text-[var(--primary)]">
                      {new Date(p.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                      {p.author ? ` · ${p.author}` : ""}
                    </p>
                    <h2 className="font-serif text-xl group-hover:text-[var(--primary)]">{p.title}</h2>
                    {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-[var(--foreground)]/70">{p.excerpt}</p>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer brandName={settings.brandName} navLinks={settings.navLinks} socialLinks={settings.socialLinks} email={settings.email} phone={settings.phone} address={settings.address} />
      {siteConfig.features.whatsappButton && <ContactButton phone={settings.phone} />}
    </>
  );
}
