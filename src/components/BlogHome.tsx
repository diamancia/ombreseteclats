"use client";
import { useState } from "react";
import Link from "next/link";
import { Gem, Newspaper, PenTool } from "lucide-react";
import { BLOG_CATEGORIES, type BlogCategoryId, type BlogConfig } from "@/lib/blog";

const ICONS = { actu: Newspaper, creation: PenTool, pierres: Gem };

export type BlogCard = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  category: string;
  minutes: number;
};

export default function BlogHome({ posts, config }: { posts: BlogCard[]; config: BlogConfig }) {
  const [category, setCategory] = useState<BlogCategoryId | null>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [angle, setAngle] = useState(0);

  const stories = config.stories.filter((s) => s.title || s.imageUrl);
  const story = stories[index % (stories.length || 1)];
  const q = query.trim().toLowerCase();
  const visible = posts.filter(
    (p) => (!category || p.category === category) && (!q || `${p.title} ${p.excerpt}`.toLowerCase().includes(q))
  );

  return (
    <>
      <h1 className="mb-6 text-center font-serif text-4xl">{config.title}</h1>

      <div className="px-4 sm:px-0">
        <input
          type="search"
          aria-label="Rechercher un article"
          placeholder="Rechercher : saphir, entretien, 3D…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-12 w-full rounded-full border border-[#cfe3d8] bg-white px-5 text-gray-900"
        />

        <div className="mt-4 grid grid-cols-3 gap-3">
          {BLOG_CATEGORIES.map(({ id }) => {
            const Icon = ICONS[id];
            const on = category === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => setCategory(on ? null : id)}
                className={`flex h-24 flex-col items-center justify-center gap-2 rounded-2xl border-2 text-sm font-semibold ${
                  on ? "border-[#046A38] bg-[#FFE3A3]" : "border-[#E3F0E9] bg-white"
                }`}
              >
                <Icon aria-hidden="true" className="h-8 w-8 text-[#046A38]" strokeWidth={1.5} />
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

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {visible.map((p) => (
            <Link key={p.id} href={`/blog/${p.slug}`} className="flex gap-4 rounded-xl border border-[#E3F0E9] bg-white p-3 hover:shadow-md">
              <div className="h-20 w-20 flex-none overflow-hidden rounded-lg bg-[#E3F0E9]">
                {p.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#046A38]">
                  {p.category in config.labels ? `${config.labels[p.category as BlogCategoryId]} · ` : ""}
                  {p.minutes} min
                </p>
                <h2 className="font-serif text-xl leading-tight">{p.title}</h2>
              </div>
            </Link>
          ))}
        </div>
        {visible.length === 0 && <p className="py-8 text-center">Aucun article pour l&apos;instant.</p>}

        {config.storiesEnabled && story && (
          <section aria-label="Histoires" className="-mx-4 mt-6 sm:mx-0 bg-[#10261b] p-4 sm:rounded-3xl">
            <div className="rounded-2xl bg-[#E3F0E9] p-4">
              <div aria-hidden="true" className="flex gap-1">
                {stories.map((_, i) => (
                  <span key={i} className={`h-1 flex-1 rounded ${i <= index ? "bg-[#046A38]" : "bg-[#c9c2ad]"}`} />
                ))}
              </div>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em]">{story.kicker}</p>
              <div className="flex h-56 items-center justify-center">
                {story.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={story.imageUrl} alt="" className="h-52 w-52 object-contain" />
                )}
              </div>
              <h2 className="min-h-16 font-serif text-3xl leading-tight">
                {story.link ? <Link href={story.link}>{story.title}</Link> : story.title}
              </h2>
              <div className="mt-3 flex gap-3">
                <button
                  type="button"
                  aria-label="Histoire précédente"
                  onClick={() => setIndex((index + stories.length - 1) % stories.length)}
                  className="h-12 w-12 rounded-full border border-[var(--foreground)] text-xl"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => setIndex((index + 1) % stories.length)}
                  className="h-12 flex-1 rounded-full bg-[#046A38] font-semibold text-white"
                >
                  Suivant →
                </button>
              </div>
            </div>
          </section>
        )}

        {config.buttonLabel && (
          <Link href={config.buttonLink || "/catalogue"} className="mt-5 block rounded-lg bg-[#F4A300] p-4 text-center font-semibold">
            {config.buttonLabel}
          </Link>
        )}
      </div>
    </>
  );
}
