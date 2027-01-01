"use client";
import { useEffect, useState } from "react";
import { adminFetch, uploadImage, IMAGE_PRESETS } from "@/lib/adminClient";
import { Plus, Edit, Trash2, Upload, X } from "lucide-react";
import BlogSettingsPanel from "@/components/admin/BlogSettingsPanel";
import { BLOG_CATEGORIES } from "@/lib/blog";

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);

  async function load() {
    const p = await adminFetch("/api/blog?all=true");
    setPosts(p);
  }
  useEffect(() => {
    load();
  }, []);

  async function remove(id: string) {
    if (!confirm("Supprimer cet article ? Les commentaires associés seront aussi supprimés.")) return;
    await adminFetch(`/api/blog/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl">Blog</h1>
          <p className="mt-1 text-sm text-gray-500">Articles affichés sur /blog, avec photos, signature et commentaires.</p>
        </div>
        <button
          onClick={() => setEditing({ title: "", slug: "", excerpt: "", content: "", images: [], author: "", language: "fr", published: true })}
          className="flex items-center gap-2 rounded-sm bg-[var(--primary)] px-4 py-2 text-xs font-semibold uppercase tracking-widest text-[var(--background)] hover:bg-[var(--primary-dark)]"
        >
          <Plus className="h-4 w-4" /> Nouvel article
        </button>
      </div>

      <BlogSettingsPanel />

      <div className="space-y-3">
        {posts.map((p) => (
          <div key={p._id} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
            <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
              {p.images?.[0] ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
              ) : null}
            </div>
            <div className="flex-1">
              <h3 className="font-medium">{p.title}</h3>
              <p className="text-xs text-gray-500">
                /blog/{p.slug} · {p.published ? "Publié" : "Brouillon"} ·{" "}
                {p.language === "ar" ? "العربية" : "Français"}
                {p.author ? ` · ${p.author}` : ""}
              </p>
            </div>
            <button onClick={() => setEditing(p)} className="text-[var(--primary)]">
              <Edit className="h-4 w-4" />
            </button>
            <button onClick={() => remove(p._id)} className="text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        {posts.length === 0 && <p className="text-gray-400">Aucun article pour l&apos;instant.</p>}
      </div>

      {editing && <BlogModal initial={editing} onClose={() => setEditing(null)} onSaved={load} />}
    </div>
  );
}

function BlogModal({ initial, onClose, onSaved }: { initial: any; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [slugTouched, setSlugTouched] = useState(!!initial.slug);

  useEffect(() => {
    if (!initial._id) return;
    fetch(`/api/blog/${initial._id}/comments`, { cache: "no-store" })
      .then((r) => r.json())
      .then(setComments)
      .catch(() => {});
  }, [initial._id]);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const payload = { ...form, slug: form.slug || slugify(form.title) };
      if (form._id) {
        await adminFetch(`/api/blog/${form._id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await adminFetch("/api/blog", { method: "POST", body: JSON.stringify(payload) });
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleImages(files: FileList) {
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const f of Array.from(files)) {
        urls.push(await uploadImage(f, IMAGE_PRESETS.product));
      }
      setForm({ ...form, images: [...(form.images || []), ...urls] });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function removeImage(idx: number) {
    setForm({ ...form, images: form.images.filter((_: any, i: number) => i !== idx) });
  }

  async function removeComment(id: string) {
    if (!confirm("Supprimer ce commentaire ?")) return;
    await adminFetch(`/api/blog/comments/${id}`, { method: "DELETE" });
    setComments(comments.filter((c) => c._id !== id));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-serif text-2xl">{form._id ? "Modifier l'article" : "Nouvel article"}</h2>
          <button onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Titre *</label>
            <input
              value={form.title}
              onChange={(e) => {
                const title = e.target.value;
                setForm({ ...form, title, slug: slugTouched ? form.slug : slugify(title) });
              }}
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Slug (URL : /blog/…)</label>
            <input
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm({ ...form, slug: slugify(e.target.value) });
              }}
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="blog-category" className="mb-2 block text-xs font-semibold uppercase tracking-wider">Rubrique</label>
            <select
              id="blog-category"
              value={form.category || ""}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm"
            >
              <option value="">Sans rubrique</option>
              {BLOG_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="blog-language" className="mb-2 block text-xs font-semibold uppercase tracking-wider">Langue</label>
            <select
              id="blog-language"
              value={form.language || "fr"}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm"
            >
              <option value="fr">Français</option>
              <option value="ar">العربية (arabe)</option>
            </select>
            <p className="mt-1 text-xs text-gray-400">
              Un article arabe s&apos;affiche de droite à gauche avec une police adaptée —
              article indépendant, pas une traduction liée à un article français.
            </p>
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Résumé (affiché dans la liste des articles)</label>
            <textarea
              rows={2}
              value={form.excerpt || ""}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Contenu *</label>
            <textarea
              rows={10}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Signature (nom affiché sous l&apos;article)</label>
            <input
              value={form.author || ""}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              placeholder="Ombre & Éclats"
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Photos</label>
            <div className="mb-3 flex flex-wrap gap-3">
              {(form.images || []).map((url: string, i: number) => (
                <div key={i} className="relative h-20 w-20 overflow-hidden rounded-lg bg-gray-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
            <label className="flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-[var(--primary)] px-4 py-2 text-xs text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--background)]">
              <Upload className="h-4 w-4" /> {uploading ? "Envoi…" : "Ajouter des photos"}
              <input type="file" accept="image/*" multiple onChange={(e) => e.target.files && handleImages(e.target.files)} className="hidden" />
            </label>
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
            <span className="text-sm">Publié (visible sur /blog)</span>
          </label>
        </div>

        {form._id && (
          <div className="mt-6 border-t border-gray-100 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
              Commentaires ({comments.length})
            </p>
            <div className="space-y-2">
              {comments.map((c) => (
                <div key={c._id} className="flex items-start justify-between gap-2 rounded-lg bg-gray-50 p-2 text-sm">
                  <div>
                    <span className="font-medium">{c.authorName}</span>
                    {c.parentId && <span className="ml-1 text-xs text-gray-400">(réponse)</span>}
                    <p className="text-gray-600">{c.content}</p>
                  </div>
                  <button onClick={() => removeComment(c._id)} className="shrink-0 text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {comments.length === 0 && <p className="text-xs text-gray-400">Aucun commentaire pour l&apos;instant.</p>}
            </div>
          </div>
        )}

        {error && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-sm border border-gray-200 px-6 py-3 text-xs font-semibold uppercase tracking-widest">
            Annuler
          </button>
          <button onClick={save} disabled={saving} className="rounded-sm bg-[var(--primary)] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[var(--background)] hover:bg-[var(--primary-dark)] disabled:opacity-60">
            {saving ? "…" : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}
