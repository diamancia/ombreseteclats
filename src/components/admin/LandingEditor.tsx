"use client";
import { useEffect, useRef, useState } from "react";
import { adminFetch, uploadCompressed, uploadVideo } from "@/lib/adminClient";
import { SPEC, TEMPLATES, withDefaults, type LandingContent, type TemplateKey } from "@/lib/landing/core";
import { mountLandingEditor } from "@/lib/landing/editor";
import { siteConfig } from "@/site.config";

const NETWORKS: [string, string, string][] = [
  ["Facebook", "facebook", "paid_social"],
  ["Instagram", "instagram", "paid_social"],
  ["TikTok", "tiktok", "paid_social"],
  ["Snapchat", "snapchat", "paid_social"],
  ["Pinterest", "pinterest", "paid_social"],
  ["Google", "google", "cpc"],
];

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function toLocalInput(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function LandingEditor({ page, onClose, onSaved }: { page: any; onClose: () => void; onSaved: () => void }) {
  const template = page.template as TemplateKey;
  const host = useRef<HTMLDivElement>(null);
  const content = useRef<LandingContent>(withDefaults(template, page.content));
  const [slug, setSlug] = useState(page.slug || slugify(TEMPLATES[template].name) + "-" + new Date().getFullYear());
  const [startAt, setStartAt] = useState(toLocalInput(page.startAt));
  const [active, setActive] = useState(!!page.active);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    const ed = mountLandingEditor(host.current!, {
      template,
      content: content.current,
      brand: siteConfig.brand.name,
      upload: (file, type) => (type === "video" ? uploadVideo(file) : uploadCompressed(file, { maxDim: 2000, maxKB: SPEC[type].max, format: "jpeg" })),
      onChange: (c) => {
        content.current = c;
        setDirty(true);
      },
      onBusy: setBusy,
    });
    return () => ed.destroy();
  }, [template]);

  async function save() {
    setSaving(true);
    setError("");
    const c = content.current;
    const payload = {
      productName: c.fields.title || TEMPLATES[template].name,
      slug,
      template,
      content: c,
      images: [],
      priceOriginal: 0,
      priceCurrent: 0,
      ctaLabel: c.fields.cta,
      ctaLink: c.fields.ctaLink,
      startAt: startAt ? new Date(startAt).toISOString() : null,
      active,
    };
    try {
      await adminFetch(page._id ? `/api/landing-pages/${page._id}` : "/api/landing-pages", { method: page._id ? "PUT" : "POST", body: JSON.stringify(payload) });
      onSaved();
    } catch (e: any) {
      const m = String(e.message || "");
      setError(
        /column|schema cache/i.test(m)
          ? "Exécutez d'abord le fichier supabase/migrations/0011_landing_templates.sql dans Supabase, puis réessayez."
          : /duplicate|unique/i.test(m)
            ? "Cette adresse est déjà utilisée par une autre page."
            : m
      );
      setSaving(false);
    }
  }

  async function copyLink(label: string, source: string, medium: string) {
    const url = `${window.location.origin}/promo/${slug}?utm_source=${source}&utm_medium=${medium}&utm_campaign=${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(label);
    } catch {
      window.prompt("Copiez ce lien :", url);
    }
  }

  const inputCls = "h-9 rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-900";

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-white text-gray-900">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-gray-200 px-3 py-2">
        <button
          onClick={() => (!dirty || confirm("Fermer sans enregistrer les modifications ?")) && onClose()}
          className="h-9 rounded-lg border border-gray-300 px-3 text-sm"
        >
          ← Fermer
        </button>
        <b className="text-sm">{TEMPLATES[template].name}</b>
        <label className="flex items-center gap-1 text-sm">
          /promo/
          <input className={`${inputCls} w-44`} value={slug} onChange={(e) => { setSlug(slugify(e.target.value.replace(/-$/, "-x")).replace(/-x$/, "-")); setDirty(true); }} aria-label="Adresse de la page" />
        </label>
        <label className="flex items-center gap-2 text-sm">
          Mise en ligne le
          <input type="datetime-local" className={inputCls} value={startAt} onChange={(e) => { setStartAt(e.target.value); setDirty(true); }} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={active} onChange={(e) => { setActive(e.target.checked); setDirty(true); }} /> Page en ligne
        </label>
        <details className="relative text-sm">
          <summary className="cursor-pointer">Liens pour les publicités</summary>
          <div className="absolute right-0 z-10 mt-2 grid w-64 gap-1 rounded-lg border border-gray-200 bg-white p-2 shadow-xl">
            {NETWORKS.map(([label, source, medium]) => (
              <button key={source} type="button" onClick={() => copyLink(label, source, medium)} className="rounded px-2 py-2 text-left hover:bg-gray-100">
                {copied === label ? `✓ Lien ${label} copié` : `Copier le lien ${label}`}
              </button>
            ))}
          </div>
        </details>
        <button
          onClick={save}
          disabled={saving || busy || !slug}
          className="ml-auto h-9 rounded-lg bg-[#046A38] px-5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {busy ? "Envoi du fichier…" : saving ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
      {error && <div className="bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}
      <div ref={host} className="min-h-0 flex-1" />
    </div>
  );
}
