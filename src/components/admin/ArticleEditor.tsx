"use client";
import { useEffect, useRef, useState } from "react";
import { adminFetch, uploadCompressed, uploadVideo } from "@/lib/adminClient";
import { BLOG_CATEGORIES } from "@/lib/blog";
import { effectivePrice } from "@/lib/pricing";
import { allImages, docText, fromLegacy, normalize, slugify, type Doc } from "@/lib/article/core";
import { mountArticleEditor } from "@/lib/article/editor";
import { siteConfig } from "@/site.config";

export default function ArticleEditor({ post, onClose, onSaved }: { post: any; onClose: () => void; onSaved: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<ReturnType<typeof mountArticleEditor> | null>(null);
  const doc = useRef<Doc>(post.design?.blocks ? normalize(post.design) : fromLegacy(post));
  const [meta, setMeta] = useState({ slug: post.slug || "", category: post.category || "", language: post.language || "fr", published: !!post.published });
  const metaRef = useRef(meta);
  const slugTouched = useRef(!!post.slug);
  const [comments, setComments] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");

  const change = (patch: Partial<typeof meta>) => {
    metaRef.current = { ...metaRef.current, ...patch };
    setMeta(metaRef.current);
    setDirty(true);
    editor.current?.refresh();
  };

  useEffect(() => {
    let stop = false;
    (async () => {
      const list = await fetch("/api/products").then((r) => r.json()).catch(() => []);
      if (stop || !host.current) return;
      editor.current = mountArticleEditor(host.current, {
        doc: doc.current,
        products: (Array.isArray(list) ? list : []).map((p: any) => ({ _id: p._id, name: p.name, price: effectivePrice(p).price, imageUrl: p.imageUrl })),
        ctx: () => ({
          slug: metaRef.current.slug,
          lang: metaRef.current.language,
          category: BLOG_CATEGORIES.find((c) => c.id === metaRef.current.category)?.label,
          date: post.createdAt,
          brand: siteConfig.brand.name,
          siteUrl: window.location.origin,
        }),
        upload: (f, video, maxKB) => (video ? uploadVideo(f) : uploadCompressed(f, { maxDim: 2000, maxKB, format: "jpeg" })),
        onChange: (d) => {
          doc.current = d;
          setDirty(true);
          if (!slugTouched.current) {
            metaRef.current = { ...metaRef.current, slug: slugify(d.title) };
            setMeta(metaRef.current);
          }
        },
        onBusy: setBusy,
      });
    })();
    if (post._id)
      fetch(`/api/blog/${post._id}/comments`, { cache: "no-store" }).then((r) => r.json()).then((c) => !stop && Array.isArray(c) && setComments(c)).catch(() => {});
    return () => {
      stop = true;
      editor.current?.destroy();
    };
  }, [post]);

  async function save() {
    const d = doc.current;
    if (!d.title.trim()) return setError("Donnez un titre à l'article avant d'enregistrer.");
    setSaving(true);
    setError("");
    // Les champs classiques restent remplis : la liste du blog, la recherche et le plan du site s'en servent.
    const payload = {
      title: d.title.trim(),
      slug: meta.slug || slugify(d.title) || `article-${Date.now()}`,
      excerpt: d.lead,
      content: docText(d),
      images: allImages(d).map((i) => i.url),
      author: d.sign.name,
      category: meta.category,
      language: meta.language,
      published: meta.published,
      design: d,
    };
    try {
      await adminFetch(post._id ? `/api/blog/${post._id}` : "/api/blog", { method: post._id ? "PUT" : "POST", body: JSON.stringify(payload) });
      onSaved();
    } catch (e: any) {
      const m = String(e.message || "");
      setError(
        /column|schema cache/i.test(m)
          ? "Le blog n'est pas encore activé : exécutez le fichier activer-tout.sql dans Supabase (SQL Editor), puis réessayez. Votre article reste ouvert."
          : /duplicate|unique/i.test(m)
            ? "Cette adresse est déjà utilisée par un autre article."
            : m === "Non autorisé"
              ? "Votre session a expiré. Reconnectez-vous dans un autre onglet, puis réessayez : votre article reste ouvert."
              : m
      );
      setSaving(false);
    }
  }

  async function removeComment(id: string) {
    if (!confirm("Supprimer ce commentaire ?")) return;
    try {
      await adminFetch(`/api/blog/comments/${id}`, { method: "DELETE" });
      setComments((c) => c.filter((x) => x._id !== id));
    } catch (e: any) {
      setError(e.message);
    }
  }

  const cls = "h-9 rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-900";

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-white text-gray-900">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-gray-200 px-3 py-2">
        <button onClick={() => (!dirty || confirm("Fermer sans enregistrer les modifications ?")) && onClose()} className="h-9 rounded-lg border border-gray-300 px-3 text-sm">
          ← Fermer
        </button>
        <label className="flex items-center gap-1 text-sm">
          /blog/
          <input
            className={`${cls} w-52`}
            value={meta.slug}
            aria-label="Adresse de l'article"
            onChange={(e) => {
              slugTouched.current = true;
              change({ slug: slugify(e.target.value) + (/[-\s]$/.test(e.target.value) ? "-" : "") });
            }}
          />
        </label>
        <select className={cls} value={meta.category} onChange={(e) => change({ category: e.target.value })} aria-label="Rubrique">
          <option value="">Sans rubrique</option>
          {BLOG_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
        <select className={cls} value={meta.language} onChange={(e) => change({ language: e.target.value })} aria-label="Langue">
          <option value="fr">Français</option>
          <option value="ar">العربية</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={meta.published} onChange={(e) => change({ published: e.target.checked })} /> Article en ligne
        </label>
        {comments.length > 0 && (
          <details className="relative text-sm">
            <summary className="cursor-pointer">Commentaires ({comments.length})</summary>
            <div className="absolute right-0 z-10 mt-2 grid max-h-80 w-80 gap-2 overflow-auto rounded-lg border border-gray-200 bg-white p-2 shadow-xl">
              {comments.map((c) => (
                <div key={c._id} className="rounded bg-gray-50 p-2">
                  <b>{c.authorName}</b>
                  {c.parentId && <span className="text-xs text-gray-500"> (réponse)</span>}
                  <p className="text-gray-700">{c.content}</p>
                  <button type="button" onClick={() => removeComment(c._id)} className="text-xs text-red-700 underline">
                    Supprimer
                  </button>
                </div>
              ))}
            </div>
          </details>
        )}
        <button onClick={save} disabled={saving || busy} className="ml-auto h-9 rounded-lg bg-[#046A38] px-5 text-sm font-semibold text-white disabled:opacity-60">
          {busy ? "Envoi de la photo…" : saving ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
      {error && <div className="bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}
      <div ref={host} className="min-h-0 flex-1" />
    </div>
  );
}
