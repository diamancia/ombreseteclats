"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BLOG_CATEGORIES, type BlogCategoryId, type BlogConfig } from "@/lib/blog";
import { arabicFont } from "@/lib/arabicFont";

// Trois nuances douces de la charte ; l'onglet choisi prend la teinte soutenue.
const TAB_COLORS = {
  actu: { off: "bg-[#E3F0E9] border-b-[#046A38]", on: "bg-[#C4E0D1] border-b-[#046A38]" },
  creation: { off: "bg-[#FBF1D8] border-b-[#F4A300]", on: "bg-[#FFE3A3] border-b-[#F4A300]" },
  pierres: { off: "bg-[#EFE7D6] border-b-[#a3835a]", on: "bg-[#E0D2B4] border-b-[#a3835a]" },
};

export type BlogCard = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  category: string;
  language: "fr" | "ar";
  minutes: number;
};

export default function BlogHome({ posts, config }: { posts: BlogCard[]; config: BlogConfig }) {
  const [category, setCategory] = useState<BlogCategoryId | null>(null);
  const [lang, setLang] = useState<"fr" | "ar">("fr");
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [angle, setAngle] = useState(0);
  const router = useRouter();

  // À la une : d'abord les histoires choisies dans les réglages (si elles ont un lien), puis les
  // derniers articles. Rien ne s'affiche qui ne mène quelque part.
  const stories = [
    ...config.stories.filter((s) => s.title && s.link).map((s) => ({ ...s, cover: false })),
    ...posts
      .filter((p) => p.language === lang)
      .map((p) => ({ kicker: config.labels[p.category as BlogCategoryId] || "", title: p.title, imageUrl: p.image, link: `/blog/${p.slug}`, cover: true })),
  ].slice(0, 4);
  const story = stories[index % (stories.length || 1)];
  const q = query.trim().toLowerCase();
  const visible = posts.filter(
    (p) =>
      p.language === lang &&
      (!category || p.category === category) &&
      (!q || `${p.title} ${p.excerpt}`.toLowerCase().includes(q))
  );
  const hasArabic = posts.some((p) => p.language === "ar");

  return (
    <>
      <div className="relative mb-2 flex min-h-11 items-center justify-center px-14">
        <button
          type="button"
          aria-label="Retour"
          onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
          className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#a3835a] bg-white sm:left-0"
        >
          <ArrowLeft aria-hidden="true" className="h-5 w-5" />
        </button>
        <h1 className="text-center font-serif text-2xl">{config.title}</h1>
      </div>

      <div className="px-4 sm:px-0">
        {config.storiesEnabled && story && (
          <section aria-label="À la une" className="-mx-4 mb-3 bg-[#10261b] p-3 sm:mx-0 sm:rounded-3xl">
            <div dir={lang === "ar" ? "rtl" : undefined} className={`rounded-2xl bg-[#E3F0E9] p-4 ${lang === "ar" ? arabicFont.className : ""}`}>
              {stories.length > 1 && (
                <div aria-hidden="true" className="mb-3 flex gap-1">
                  {stories.map((_, i) => (
                    <span key={i} className={`h-1 flex-1 rounded ${i <= index % stories.length ? "bg-[#046A38]" : "bg-[#c9c2ad]"}`} />
                  ))}
                </div>
              )}
              <Link href={story.link} className="block">
                {story.kicker && <span className="block text-[11px] font-semibold uppercase tracking-[0.16em]">{story.kicker}</span>}
                {story.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={story.imageUrl} alt="" className={story.cover ? "mt-2 aspect-video w-full rounded-lg object-cover" : "mx-auto mt-2 h-32 w-32 object-contain"} />
                )}
                <h2 className={`mt-3 text-2xl leading-tight ${lang === "ar" ? "" : "font-serif"}`}>{story.title}</h2>
              </Link>
              <div className="mt-3 flex gap-3">
                {stories.length > 1 && (
                  <button
                    type="button"
                    aria-label="Article précédent"
                    onClick={() => setIndex((index + stories.length - 1) % stories.length)}
                    className="h-11 w-11 flex-none rounded-full border border-[var(--foreground)] text-xl"
                  >
                    {lang === "ar" ? "→" : "←"}
                  </button>
                )}
                <Link href={story.link} className="flex h-11 flex-1 items-center justify-center rounded-full bg-[#046A38] font-semibold text-white">
                  {lang === "ar" ? "اقرأ المقال" : "Lire l’article"}
                </Link>
                {stories.length > 1 && (
                  <button
                    type="button"
                    aria-label="Article suivant"
                    onClick={() => setIndex((index + 1) % stories.length)}
                    className="h-11 w-11 flex-none rounded-full border border-[var(--foreground)] text-xl"
                  >
                    {lang === "ar" ? "←" : "→"}
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {hasArabic && (
          <div className="mb-3 flex gap-2">
            <button
              type="button"
              aria-pressed={lang === "fr"}
              onClick={() => setLang("fr")}
              className={`h-10 flex-1 rounded-full text-sm font-semibold ${lang === "fr" ? "bg-[#046A38] text-white" : "bg-[#E3F0E9] text-[var(--foreground)]/70"}`}
            >
              Français
            </button>
            <button
              type="button"
              aria-pressed={lang === "ar"}
              onClick={() => setLang("ar")}
              className={`h-10 flex-1 rounded-full text-sm font-semibold ${arabicFont.className} ${lang === "ar" ? "bg-[#046A38] text-white" : "bg-[#E3F0E9] text-[var(--foreground)]/70"}`}
            >
              العربية
            </button>
          </div>
        )}

        <input
          type="search"
          aria-label="Rechercher un article"
          placeholder="Rechercher : saphir, entretien, 3D…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-12 w-full rounded-full border border-[#cfe3d8] bg-white px-5 text-gray-900"
        />

        <div className="mt-3 grid grid-cols-3 gap-px">
          {BLOG_CATEGORIES.map(({ id }) => {
            const on = category === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => setCategory(on ? null : id)}
                className={`h-[52px] font-serif text-[length:clamp(12px,4.3vw,18px)] font-bold uppercase tracking-[0.04em] ${
                  on ? `border-b-[6px] ${TAB_COLORS[id].on}` : `border-b-[3px] ${TAB_COLORS[id].off}`
                }`}
              >
                {config.labels[id]}
              </button>
            );
          })}
        </div>

        {category === "creation" && config.viewerImageUrl && (
          <div className="mt-4 rounded-2xl border border-[#E3F0E9] bg-white p-4">
            <div className="flex h-60 items-center justify-center [perspective:800px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={config.viewerImageUrl} alt="Pièce à incliner" className="h-56 w-56 object-contain" style={{ transform: `rotateY(${angle}deg)` }} />
            </div>
            <label className="block text-sm">
              Faites tourner la pièce
              <input type="range" min={-60} max={60} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="h-11 w-full accent-[#046A38]" />
            </label>
          </div>
        )}

        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className={`mt-5 grid gap-3 md:grid-cols-2 ${lang === "ar" ? arabicFont.className : ""}`}
        >
          {visible.map((p) => (
            <Link key={p.id} href={`/blog/${p.slug}`} className="overflow-hidden rounded-xl border border-[#E3F0E9] bg-white hover:shadow-md">
              <div className="aspect-video w-full overflow-hidden bg-[#E3F0E9]">
                {p.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#046A38]">
                  {p.category in config.labels ? `${config.labels[p.category as BlogCategoryId]} · ` : ""}
                  {p.minutes} min
                </p>
                <h2 className={lang === "ar" ? "text-xl leading-tight" : "font-serif text-xl leading-tight"}>{p.title}</h2>
                {p.excerpt && <p className="mt-1 line-clamp-2 text-sm opacity-80">{p.excerpt}</p>}
              </div>
            </Link>
          ))}
        </div>
        {visible.length === 0 && <p className="py-8 text-center">{posts.length ? "Aucun article pour ce choix." : "Nos premiers articles arrivent bientôt."}</p>}

        {config.buttonLabel && (
          <Link href={config.buttonLink || "/catalogue"} className="mt-5 block rounded-lg bg-[#F4A300] p-4 text-center font-semibold">
            {config.buttonLabel}
          </Link>
        )}
      </div>
    </>
  );
}
