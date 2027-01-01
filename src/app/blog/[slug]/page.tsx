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
import { resolveBlogConfig } from "@/lib/blog";
import { getBlogPostBySlug, listCommentsForPost, getSettings } from "@/lib/db";
import { siteConfig } from "@/site.config";
import { arabicFont } from "@/lib/arabicFont";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post || !post.published) return {};
  const title = `${post.title} | ${siteConfig.brand.name}`;
  const description = post.excerpt || post.content.slice(0, 160);
  const images = post.images?.[0] ? [{ url: post.images[0] }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { title, description, images, type: "article" },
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
        </article>
      </main>
      <Footer compact brandName={settings.brandName} navLinks={settings.navLinks} socialLinks={settings.socialLinks} email={settings.email} phone={settings.phone} address={settings.address} />
      {siteConfig.features.whatsappButton && <ContactButton phone={settings.phone} />}
    </>
  );
}
