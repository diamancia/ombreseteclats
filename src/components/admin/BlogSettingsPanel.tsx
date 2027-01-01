"use client";
import { useEffect, useState } from "react";
import { adminFetch, uploadImage, IMAGE_PRESETS } from "@/lib/adminClient";
import { BLOG_CATEGORIES, resolveBlogConfig, type BlogConfig, type BlogStory } from "@/lib/blog";

const input = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900";

export default function BlogSettingsPanel() {
  const [config, setConfig] = useState<BlogConfig | null>(null);
  const [ready, setReady] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((s) => {
        setReady(s.blogConfig !== undefined);
        setConfig(resolveBlogConfig(s.blogConfig));
      })
      .catch(() => setMsg("Réglages illisibles."));
  }, []);

  if (!config) return msg ? <p className="mb-6 text-sm text-red-600">{msg}</p> : null;

  const set = (patch: Partial<BlogConfig>) => setConfig({ ...config, ...patch });
  const setStory = (i: number, patch: Partial<BlogStory>) =>
    set({ stories: config.stories.map((s, n) => (n === i ? { ...s, ...patch } : s)) });

  async function upload(file: File | undefined, apply: (url: string) => void) {
    if (!file) return;
    setMsg("Envoi de la photo…");
    try {
      apply(await uploadImage(file, { maxDim: 1200, maxKB: 300 }));
      setMsg("Photo ajoutée. Pensez à enregistrer.");
    } catch (err: any) {
      setMsg(err.message);
    }
  }

  async function save() {
    setMsg("Enregistrement…");
    try {
      await adminFetch("/api/settings", { method: "PUT", body: JSON.stringify({ blogConfig: config }) });
      setMsg("Réglages enregistrés.");
    } catch (err: any) {
      setMsg(err.message);
    }
  }

  return (
    <details className="mb-8 rounded-2xl bg-white p-5 shadow-sm">
      <summary className="cursor-pointer font-serif text-xl">Réglages de la page Blog</summary>
      {!ready && (
        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Pour enregistrer, exécutez d&apos;abord le fichier supabase/migrations/0008_blog_sections.sql dans l&apos;éditeur SQL de Supabase.
        </p>
      )}
      <div className="mt-4 space-y-4 text-sm">
        <label className="block">Titre de la page<input className={input} value={config.title} onChange={(e) => set({ title: e.target.value })} /></label>

        <div className="grid grid-cols-3 gap-3">
          {BLOG_CATEGORIES.map((c) => (
            <label key={c.id}>Carreau {c.label}<input className={input} value={config.labels[c.id]} onChange={(e) => set({ labels: { ...config.labels, [c.id]: e.target.value } })} /></label>
          ))}
        </div>

        <label className="flex items-center gap-2"><input type="checkbox" checked={config.storiesEnabled} onChange={(e) => set({ storiesEnabled: e.target.checked })} />Afficher « À la une » en haut du blog</label>
        <p className="text-xs text-gray-500">Vos derniers articles s&apos;y affichent tout seuls. Une histoire ci-dessous n&apos;apparaît, en premier, que si elle a un lien.</p>
        {config.stories.map((s, i) => (
          <div key={i} className="space-y-2 rounded-lg border border-gray-200 p-3">
            <input className={input} aria-label="Sur-titre" placeholder="Sur-titre" value={s.kicker} onChange={(e) => setStory(i, { kicker: e.target.value })} />
            <input className={input} aria-label="Titre" placeholder="Titre" value={s.title} onChange={(e) => setStory(i, { title: e.target.value })} />
            <input className={input} aria-label="Lien" placeholder="Lien facultatif, ex. /blog/mon-article" value={s.link} onChange={(e) => setStory(i, { link: e.target.value })} />
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {s.imageUrl && <img src={s.imageUrl} alt="" className="h-14 w-14 object-contain" />}
              <input type="file" accept="image/*" aria-label="Photo" onChange={(e) => upload(e.target.files?.[0], (url) => setStory(i, { imageUrl: url }))} />
              <button type="button" className="text-red-600" onClick={() => set({ stories: config.stories.filter((_, n) => n !== i) })}>Supprimer</button>
            </div>
          </div>
        ))}
        <button type="button" className="rounded-lg border border-[var(--primary)] px-4 py-2 text-[var(--primary)]" onClick={() => set({ stories: [...config.stories, { kicker: "", title: "", imageUrl: "", link: "" }] })}>Ajouter une histoire</button>

        <div>
          <p>Image pivotante (carreau Création)</p>
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {config.viewerImageUrl && <img src={config.viewerImageUrl} alt="" className="h-14 w-14 object-contain" />}
            <input type="file" accept="image/*" aria-label="Image pivotante" onChange={(e) => upload(e.target.files?.[0], (url) => set({ viewerImageUrl: url }))} />
            <button type="button" className="text-red-600" onClick={() => set({ viewerImageUrl: "" })}>Retirer</button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label>Texte du bouton<input className={input} value={config.buttonLabel} onChange={(e) => set({ buttonLabel: e.target.value })} /></label>
          <label>Lien du bouton<input className={input} value={config.buttonLink} onChange={(e) => set({ buttonLink: e.target.value })} /></label>
        </div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={config.animationEnabled} onChange={(e) => set({ animationEnabled: e.target.checked })} />Animation des lingots en fin d&apos;article</label>

        <button type="button" onClick={save} disabled={!ready} className="rounded-sm bg-[var(--primary)] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[var(--background)] disabled:opacity-50">Enregistrer les réglages</button>
        {msg && <p role="status">{msg}</p>}
      </div>
    </details>
  );
}
