"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/adminClient";
import { Plus, Edit, Trash2, ExternalLink } from "lucide-react";
import BlogSettingsPanel from "@/components/admin/BlogSettingsPanel";
import ArticleEditor from "@/components/admin/ArticleEditor";
import { PLANS, emptyDoc } from "@/lib/article/core";

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [loadError, setLoadError] = useState("");

  async function load() {
    try {
      setPosts(await adminFetch("/api/blog?all=true"));
      setLoadError("");
    } catch (e: any) {
      setLoadError(e.message);
    }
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
          <p className="mt-1 text-sm text-gray-500">Choisissez un plan, écrivez en voyant l&apos;article, puis suivez les conseils de référencement.</p>
        </div>
        <button
          onClick={() => setChoosing(!choosing)}
          className="flex items-center gap-2 rounded-sm bg-[var(--primary)] px-4 py-2 text-xs font-semibold uppercase tracking-widest text-[var(--background)] hover:bg-[var(--primary-dark)]"
        >
          <Plus className="h-4 w-4" /> Nouvel article
        </button>
      </div>

      {loadError && (
        <p className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {loadError === "Non autorisé" ? (
            <>
              Votre session a expiré. <a href="/admin/login" className="underline">Reconnectez-vous</a> pour voir et enregistrer vos articles.
            </>
          ) : /schema cache|does not exist/i.test(loadError) ? (
            "Le blog n'est pas encore activé dans votre base : exécutez le fichier activer-tout.sql dans Supabase (SQL Editor), puis rechargez cette page."
          ) : (
            loadError
          )}
        </p>
      )}

      {choosing && (
        <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {PLANS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => {
                setChoosing(false);
                setEditing({ design: { ...emptyDoc(), blocks: p.blocks() }, published: false });
              }}
              className="rounded-xl border border-gray-200 bg-white p-4 text-left hover:ring-2 hover:ring-[#046A38]"
            >
              <b className="block text-sm text-gray-900">{p.label}</b>
              <span className="text-xs text-gray-500">{p.note}</span>
            </button>
          ))}
        </div>
      )}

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
            {p.published && (
              <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" title="Voir l'article" className="text-gray-500">
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            <button onClick={() => setEditing(p)} title="Modifier" className="text-[var(--primary)]">
              <Edit className="h-4 w-4" />
            </button>
            <button onClick={() => remove(p._id)} className="text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        {posts.length === 0 && !loadError && <p className="text-gray-400">Aucun article pour l&apos;instant.</p>}
      </div>

      {editing && (
        <ArticleEditor
          post={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}
