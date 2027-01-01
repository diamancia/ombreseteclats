import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Cart from "@/components/Cart";
import BlogHome from "@/components/BlogHome";
import { resolveBlogConfig, readingMinutes } from "@/lib/blog";
import ContactButton from "@/components/ContactButton";
import { listBlogPosts, getSettings } from "@/lib/db";
import { siteConfig } from "@/site.config";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const [posts, settingsDoc] = await Promise.all([// Table du blog pas encore créée : la page reste affichée, sans articles.
    listBlogPosts({ publishedOnly: true }).catch(() => []), getSettings()]);
  const settings: any = settingsDoc || {};

  return (
    <>
      <Navbar
        brandName={settings.brandName}
        navLinks={settings.navLinks}
        announcements={settings.announcements}
        socialLinks={settings.socialLinks}
        address={settings.address}
        showShopRows={false}
      />
      <Cart />
      <main className="min-h-screen bg-[var(--background)] py-3">
        <div className="mx-auto max-w-3xl sm:px-6">
          <BlogHome
            config={resolveBlogConfig(settings.blogConfig)}
            posts={posts.map((p) => ({
              id: p._id,
              slug: p.slug,
              title: p.title,
              excerpt: p.excerpt || "",
              image: p.images?.[0] || "",
              category: p.category || "",
              language: p.language,
              minutes: readingMinutes(p.content),
            }))}
          />
        </div>
      </main>
      <Footer compact brandName={settings.brandName} navLinks={settings.navLinks} socialLinks={settings.socialLinks} email={settings.email} phone={settings.phone} address={settings.address} />
      {siteConfig.features.whatsappButton && <ContactButton phone={settings.phone} />}
    </>
  );
}
