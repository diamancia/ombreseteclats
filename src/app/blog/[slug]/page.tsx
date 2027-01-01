import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Cart from "@/components/Cart";
import ContactButton from "@/components/ContactButton";
import BlogComments from "@/components/BlogComments";
import FollowUs from "@/components/FollowUs";
import ReadingEndAnimation from "@/components/ReadingEndAnimation";
import { BLOG_CATEGORIES, resolveBlogConfig } from "@/lib/blog";
import ArticleView from "@/components/ArticleView";
import { articleJsonLd, fromLegacy, normalize, renderArticle, type Ctx } from "@/lib/article/core";
import { effectivePrice } from "@/lib/pricing";
import { getBlogPostBySlug, listBlogPosts, listCommentsForPost, listProducts, getSettings } from "@/lib/db";
import { siteConfig } from "@/site.config";
import { arabicFont } from "@/lib/arabicFont";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post || !post.published) return {};
  const seo = post.design?.seo || {};
  const title = `${seo.title || post.title} | ${siteConfig.brand.name}`;
  const description = seo.desc || post.excerpt || post.content.slice(0, 160);
  const images = post.images?.[0] ? [{ url: post.images[0] }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { title, description, images, type: "article", publishedTime: post.createdAt, modifiedTime: post.updatedAt },
    twitter: { card: "summary_large_image", title, description, images: post.images?.[0] ? [post.images[0]] : undefined },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post || !post.published) notFound();

  const [comments, settingsDoc] = await Promise.all([listCommentsForPost(post._id), getSettings()]);
  const settings: any = settingsDoc || {};
  const isArabic = post.language === "ar";

  const design = post.design?.blocks ? normalize(post.design) : null;
  const ctx: Ctx = {
    live: true,
    slug: post.slug,
    lang: post.language,
    date: post.createdAt,
    updated: post.updatedAt,
    category: BLOG_CATEGORIES.find((c) => c.id === post.category)?.label,
    brand: siteConfig.brand.name,
    siteUrl: SITE_URL,
  };
  const jsonLd = <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleJsonLd(design || fromLegacy(post), ctx) }} />;
  // À lire ensuite : même langue, même rubrique d'abord.
  const related = (await listBlogPosts({ publishedOnly: true }))
    .filter((p) => p._id !== post._id && p.language === post.language)
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
    .slice(0, 3);

  if (design) {
    const needsProducts = design.blocks.some((b) => b.t === "products" && b.ids.some(Boolean));
    if (needsProducts)
      ctx.products = (await listProducts({ statusNot: "unavailable" })).map((p: any) => ({ _id: p._id, name: p.name, price: effectivePrice(p).price, imageUrl: p.imageUrl }));
    return (
      <>
        {jsonLd}
        <Navbar
          brandName={settings.brandName}
          navLinks={settings.navLinks}
          announcements={settings.announcements}
          socialLinks={settings.socialLinks}
          address={settings.address}
          showShopRows={false}
        />
        <Cart />
        <main className="min-h-screen pb-6 pt-4" style={{ background: design.colors.edge }}>
          <div className="mx-auto max-w-[876px] px-3">
            <Link href="/blog" aria-label="Retour au journal" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#a3835a] bg-white text-xl">
              ←
            </Link>
          </div>
          <ArticleView html={renderArticle(design, ctx)} className={isArabic ? `ar-font ${arabicFont.className}` : ""} />
          <div className="mx-auto max-w-[876px] px-3">
            <div className="rounded-md bg-[var(--background)] px-5 py-6">
              {resolveBlogConfig(settings.blogConfig).animationEnabled && <ReadingEndAnimation key={post._id} />}
              {design.comments && <BlogComments postId={post._id} initialComments={comments} />}
              <RelatedPosts posts={related} arabic={isArabic} />
              <FollowUs socialLinks={settings.socialLinks} />
            </div>
          </div>
        </main>
        <Footer compact brandName={settings.brandName} navLinks={settings.navLinks} socialLinks={settings.socialLinks} email={settings.email} phone={settings.phone} address={settings.address} />
        {siteConfig.features.whatsappButton && <ContactButton phone={settings.phone} />}
      </>
    );
  }

  return (
    <>
      {jsonLd}
      <Navbar
        brandName={settings.brandName}
        navLinks={settings.navLinks}
        announcements={settings.announcements}
        socialLinks={settings.socialLinks}
        address={settings.address}
        showShopRows={false}
      />
      <Cart />
      <main className="min-h-screen bg-[var(--background)] py-4">
        <article
          lang={isArabic ? "ar" : undefined}
          dir={isArabic ? "rtl" : undefined}
          className={`mx-auto max-w-3xl px-6 ${isArabic ? arabicFont.className : ""}`}
        >
          <Link href="/blog" aria-label="Retour au journal" className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#a3835a] bg-white text-xl">
            ←
          </Link>
          <div className="mb-8 text-center">
            <p className="mb-2 text-[10px] uppercase tracking-wider text-[var(--primary)]">
              {new Date(post.createdAt).toLocaleDateString(isArabic ? "ar" : "fr-FR", { day: "numeric", month: "long", year: "numeric" })}
            </p>
            <h1 className={`text-4xl tracking-wide [text-wrap:balance] sm:text-5xl ${isArabic ? "" : "font-serif"}`}>{post.title}</h1>
          </div>

          {post.images?.[0] && (
            <div className="mb-8 overflow-hidden rounded-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.images[0]} alt={post.title} className="w-full object-cover" />
            </div>
          )}

          <div className="whitespace-pre-wrap text-base leading-relaxed text-[var(--foreground)]/85">{post.content}</div>

          {post.images && post.images.length > 1 && (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {post.images.slice(1).map((url, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={url} alt="" loading="lazy" decoding="async" className="aspect-square rounded-lg object-cover" />
              ))}
            </div>
          )}

          {post.author && (
            <p className={`mt-8 text-lg italic text-[var(--primary)] ${isArabic ? "text-left" : "text-right font-serif"}`}>— {post.author}</p>
          )}

          {resolveBlogConfig(settings.blogConfig).animationEnabled && <ReadingEndAnimation key={post._id} />}

          <FollowUs socialLinks={settings.socialLinks} />

          <BlogComments postId={post._id} initialComments={comments} />
          <RelatedPosts posts={related} arabic={isArabic} />
        </article>
      </main>
      <Footer compact brandName={settings.brandName} navLinks={settings.navLinks} socialLinks={settings.socialLinks} email={settings.email} phone={settings.phone} address={settings.address} />
      {siteConfig.features.whatsappButton && <ContactButton phone={settings.phone} />}
    </>
  );
}

function RelatedPosts({ posts, arabic }: { posts: { _id: string; slug: string; title: string; images: string[] }[]; arabic: boolean }) {
  if (!posts.length) return null;
  return (
    <section className="my-8" dir={arabic ? "rtl" : undefined}>
      <h2 className="mb-4 text-center font-serif text-2xl">{arabic ? "اقرأ أيضا" : "À lire ensuite"}</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {posts.map((p) => (
          <Link key={p._id} href={`/blog/${p.slug}`} className="flex items-center gap-3 rounded-lg bg-white p-2 sm:block">
            {p.images?.[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.images[0]} alt="" loading="lazy" decoding="async" className="aspect-video w-28 flex-none rounded object-cover sm:w-full" />
            )}
            <span className="block text-sm font-medium sm:mt-2">{p.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
