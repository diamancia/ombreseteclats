// Articles du journal construits par blocs : structure, rendu HTML, données pour Google et conseils
// de référencement. Même rendu sur le site (/blog/[slug]) et dans l'éditeur de l'admin.
// Tout texte passe par esc() ou cleanRich(), toute couleur par isHex().

export type Img = { url: string; alt: string; cap?: string; warn?: string[]; info?: string };
export type BlockType = "p" | "h2" | "h3" | "imgs" | "side" | "ba" | "video" | "quote" | "list" | "tip" | "products" | "cta" | "faq";
export type Block = { id: string; t: BlockType; hint?: string; [k: string]: any };
export type Colors = { page: string; edge: string; title: string; text: string; accent: string };
export type Doc = {
  title: string;
  lead: string;
  cover: Img;
  blocks: Block[];
  colors: Colors;
  toc: boolean;
  share: boolean;
  comments: boolean;
  sign: { name: string; role: string; bio: string; photo: Img };
  seo: { keyword: string; title: string; desc: string };
};
export type Product = { _id: string; name: string; price: number; imageUrl?: string };
export type Ctx = { live: boolean; slug: string; lang?: string; date?: string; updated?: string; category?: string; products?: Product[]; siteUrl?: string; brand: string };

export const ORIGIN: Colors = { page: "#ffffff", edge: "#faf7f0", title: "#2a2519", text: "#3a3326", accent: "#8a6d47" };

type Spec = { r: string; ratio: string; size: string; min: number; max: number };
const S: Record<string, Spec> = {
  wide: { r: "16/9", ratio: "16:9", size: "1600 × 900", min: 1000, max: 500 },
  portrait: { r: "4/5", ratio: "4:5", size: "1080 × 1350", min: 700, max: 400 },
  tall: { r: "3/4", ratio: "3:4", size: "1080 × 1440", min: 700, max: 400 },
  square: { r: "1/1", ratio: "1:1", size: "1080 × 1080", min: 600, max: 300 },
  pano: { r: "21/9", ratio: "21:9", size: "1920 × 823", min: 1200, max: 500 },
};
export const LAYOUTS: Record<string, { label: string; slots: Spec[] }> = {
  solo: { label: "Une grande photo", slots: [S.wide] },
  duo: { label: "Duo côte à côte", slots: [S.portrait, S.portrait] },
  trio: { label: "Trio", slots: [S.square, S.square, S.square] },
  mosaique: { label: "Mosaïque (1 grande + 2 petites)", slots: [S.tall, S.square, S.square] },
  polaroid: { label: "Polaroïds inclinés", slots: [S.square, S.square, S.square] },
  pano: { label: "Panorama bord à bord", slots: [S.pano] },
};
// Vidéos : fichier MP4 déposé, ou lien YouTube (aucune limite de durée).
export const VIDEOS: Record<string, Spec & { label: string }> = {
  wide: { label: "Horizontale 16:9", r: "16/9", ratio: "16:9", size: "1920 × 1080", min: 1280, max: 20480 },
  tall: { label: "Verticale 9:16 (Reels, TikTok)", r: "9/16", ratio: "9:16", size: "1080 × 1920", min: 720, max: 20480 },
  square: { label: "Carrée 1:1", r: "1/1", ratio: "1:1", size: "1080 × 1080", min: 720, max: 20480 },
};
export const ytId = (v: unknown) => /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/.exec(String(v || ""))?.[1] || "";
export const COVER = S.wide, SIDE = S.portrait, AVATAR: Spec = { ...S.square, size: "600 × 600", min: 300 };

export const BLOCKS: Record<BlockType, { label: string; make: () => Record<string, any> }> = {
  p: { label: "Texte", make: () => ({ text: "" }) },
  h2: { label: "Titre de partie", make: () => ({ text: "" }) },
  h3: { label: "Sous-titre", make: () => ({ text: "" }) },
  imgs: { label: "Photos (6 dispositions)", make: () => ({ layout: "duo", imgs: [] }) },
  side: { label: "Photo à côté d’un texte", make: () => ({ text: "", left: false, imgs: [] }) },
  ba: { label: "Du croquis au bijou (curseur)", make: () => ({ a: "Croquis", b: "Bijou", imgs: [] }) },
  video: { label: "Vidéo (MP4 ou YouTube)", make: () => ({ fmt: "wide", yt: "", cap: "", file: { url: "", alt: "" } }) },
  quote: { label: "Citation", make: () => ({ text: "", by: "" }) },
  list: { label: "Liste", make: () => ({ text: "", num: false }) },
  tip: { label: "Conseil de l’atelier", make: () => ({ title: "Le conseil de l’atelier", text: "" }) },
  products: { label: "Bijoux de la boutique", make: () => ({ title: "Les bijoux de cet article", ids: ["", "", ""] }) },
  cta: { label: "Bouton", make: () => ({ text: "Découvrir la boutique", href: "/catalogue" }) },
  faq: { label: "Questions fréquentes", make: () => ({ title: "Vos questions", qa: [{ q: "", a: "" }, { q: "", a: "" }, { q: "", a: "" }] }) },
};
export const newId = () => Math.random().toString(36).slice(2, 9);
export const makeBlock = (t: BlockType, extra: Record<string, any> = {}): Block => ({ id: newId(), t, ...BLOCKS[t].make(), ...extra });
const noImg = (): Img => ({ url: "", alt: "" });

export function emptyDoc(): Doc {
  return { title: "", lead: "", cover: noImg(), blocks: [makeBlock("p")], colors: { ...ORIGIN }, toc: true, share: true, comments: true, sign: { name: "Ombre & Éclats", role: "", bio: "", photo: noImg() }, seo: { keyword: "", title: "", desc: "" } };
}

// Plans prêts à remplir. Les indications (hint) ne se voient que dans l'éditeur, jamais en ligne.
const h = (t: BlockType, hint: string, extra = {}) => makeBlock(t, { hint, ...extra });
export const PLANS: { key: string; label: string; note: string; blocks: () => Block[] }[] = [
  { key: "libre", label: "Page blanche", note: "Vous composez tout", blocks: () => [makeBlock("p")] },
  {
    key: "guide", label: "Guide d’une pierre", note: "« Comment reconnaître une vraie perle ? »",
    blocks: () => [h("p", "Répondez à la question du titre en 2 ou 3 phrases, tout de suite."), h("h2", "Comment la reconnaître ?"), h("p", "Les signes visibles, puis le test simple à faire chez soi."), h("imgs", "", { layout: "mosaique" }), h("h2", "Quel est son prix ?"), h("list", "Un critère de prix par ligne"), h("tip", "Un secret d’atelier"), h("products", ""), h("faq", "")],
  },
  {
    key: "creation", label: "Histoire d’une création", note: "Du croquis au bijou",
    blocks: () => [h("p", "Qui l’a demandée, et pourquoi ?"), h("ba", ""), h("h2", "Le choix de la pierre"), h("side", "Pourquoi cette pierre et pas une autre ?"), h("h2", "Le travail à l’établi"), h("imgs", "", { layout: "polaroid" }), h("quote", "Une phrase du client ou de l’artisan"), h("cta", "", { text: "Imaginer ma pièce", href: "/sur-mesure" })],
  },
  {
    key: "entretien", label: "Conseils d’entretien", note: "« Comment nettoyer l’argent ? »",
    blocks: () => [h("p", "La réponse courte d’abord."), h("h2", "Étape par étape"), h("list", "Une étape par ligne", { num: true }), h("imgs", "", { layout: "trio" }), h("h2", "Les erreurs à éviter"), h("list", "Une erreur par ligne"), h("tip", "Le geste de l’atelier"), h("faq", "")],
  },
  {
    key: "achat", label: "Guide d’achat cadeau", note: "« Quel bijou offrir pour un mariage ? »",
    blocks: () => [h("p", "Pour qui est ce guide ?"), h("h2", "Selon votre budget"), h("p", "Des repères en dirhams."), h("products", ""), h("h2", "Selon sa personnalité"), h("imgs", "", { layout: "duo" }), h("p", "Aidez à choisir."), h("h2", "Livraison et emballage"), h("p", "Délais et livraison au Maroc."), h("faq", "")],
  },
];

// --- Sécurité et texte -----------------------------------------------------------------------
export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const isHex = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
const safeHref = (v: unknown) => { const s = String(v || "").trim(); return /^(https?:\/\/|\/(?!\/)|#|tel:|mailto:)/i.test(s) ? s : ""; };
const safeUrl = (v: unknown) => { const s = String(v || ""); return /^(https?:|blob:|\/(?!\/))/i.test(s) ? s : ""; };
const dh = (v: unknown) => Number(v).toLocaleString("fr-FR") + " DH";

function colorOf(attrs: string): string {
  const m = /(?:^|[\s;"'])color\s*[:=]\s*["']?\s*(#[0-9a-f]{6}|#[0-9a-f]{3}|rgba?\([^)]*\))/i.exec(attrs);
  if (!m) return "";
  if (m[1][0] === "#") return m[1].length === 4 ? "#" + [...m[1].slice(1)].map((c) => c + c).join("") : m[1].toLowerCase();
  const n = m[1].match(/\d+/g) || [];
  return n.length >= 3 ? "#" + n.slice(0, 3).map((x) => Math.min(255, +x).toString(16).padStart(2, "0")).join("") : "";
}
// Ne garde que gras, italique, souligné, couleur et liens ; tout le reste devient du texte.
export function cleanRich(html: unknown): string {
  const re = /<(\/?)([a-z][a-z0-9]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|([^<]+)|</gi;
  const stack: { src: string; close: string }[] = [];
  let out = "", m: RegExpExecArray | null;
  while ((m = re.exec(String(html ?? "")))) {
    if (m[4] !== undefined) { out += m[4].replace(/&(?!#?\w{1,10};)/g, "&amp;").replace(/>/g, "&gt;"); continue; }
    if (!m[2]) { out += "&lt;"; continue; }
    const tag = m[2].toLowerCase(), attrs = m[3] || "";
    if (tag === "br") { out += "<br>"; continue; }
    if (tag === "div" || tag === "p") { if (!m[1] && out && !out.endsWith("<br>")) out += "<br>"; continue; }
    if (!["b", "strong", "i", "em", "u", "a", "span", "font"].includes(tag)) continue;
    if (m[1]) {
      if (!stack.some((s) => s.src === tag)) continue;
      for (;;) { const s = stack.pop()!; out += s.close; if (s.src === tag) break; }
      continue;
    }
    let open = "", close = "";
    if (tag === "b" || tag === "strong") [open, close] = ["<strong>", "</strong>"];
    else if (tag === "i" || tag === "em") [open, close] = ["<em>", "</em>"];
    else if (tag === "u") [open, close] = ["<u>", "</u>"];
    else if (tag === "a") {
      const href = safeHref((/href\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs) || []).slice(1).find(Boolean)?.replace(/&amp;/g, "&"));
      if (href) [open, close] = [`<a href="${esc(href)}"${/^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : ""}>`, "</a>"];
    } else { const c = colorOf(attrs); if (c) [open, close] = [`<span style="color:${c}">`, "</span>"]; }
    stack.push({ src: tag, close });
    out += open;
  }
  while (stack.length) out += stack.pop()!.close;
  return out.replace(/(<br>\s*)+$/, "");
}
export const plain = (html: unknown) =>
  String(html ?? "").replace(/<br>/g, " ").replace(/<[^>]*>/g, "").replace(/&nbsp;|&#160;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const slugify = (s: string) => fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

function lum(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => { const s = parseInt(hex.slice(i, i + 2), 16) / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// Version de la couleur assez contrastée pour être lue comme un lien sur la page.
function readable(c: string, bg: string) {
  const to = lum(bg) > 0.35 ? 0 : 255;
  let v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), h = c;
  for (let i = 0; i < 25 && contrast(h, bg) < 4.5; i++) { v = v.map((x) => x + (to - x) * 0.1); h = "#" + v.map((x) => Math.round(x).toString(16).padStart(2, "0")).join(""); }
  return h;
}
const on = (c: string) => (contrast(c, "#ffffff") >= contrast(c, "#1a1710") ? "#ffffff" : "#1a1710");

export function normalize(raw: any): Doc {
  const d = emptyDoc(), r = raw || {};
  const colors = { ...ORIGIN };
  for (const k of Object.keys(ORIGIN) as (keyof Colors)[]) if (isHex(r.colors?.[k])) colors[k] = r.colors[k];
  return {
    ...d, ...r, colors,
    cover: { ...d.cover, ...r.cover },
    sign: { ...d.sign, ...r.sign, photo: { ...d.sign.photo, ...r.sign?.photo } },
    seo: { ...d.seo, ...r.seo },
    blocks: (Array.isArray(r.blocks) ? r.blocks : d.blocks).filter((b: any) => b && b.t in BLOCKS).map((b: any) => ({ ...BLOCKS[b.t as BlockType].make(), ...b, id: String(b.id || newId()).replace(/\W/g, "") })),
  };
}

// Article de l'ancien éditeur (texte simple + liste de photos) converti en blocs.
export function fromLegacy(p: any): Doc {
  const d = emptyDoc(), images: string[] = p.images || [];
  d.title = p.title || "";
  d.lead = p.excerpt || "";
  d.cover.url = images[0] || "";
  d.sign.name = p.author || "";
  const blocks = String(p.content || "").split(/\n\s*\n/).filter((x) => x.trim()).map((x) => makeBlock("p", { text: esc(x.trim()).replace(/\n/g, "<br>") }));
  for (let i = 1; i < images.length; ) {
    const n = Math.min(3, images.length - i);
    blocks.push(makeBlock("imgs", { layout: ["solo", "duo", "trio"][n - 1], imgs: images.slice(i, i + n).map((url) => ({ url, alt: "" })) }));
    i += n;
  }
  d.blocks = blocks.length ? blocks : d.blocks;
  return d;
}

export const allImages = (d: Doc): Img[] => [d.cover, ...d.blocks.flatMap((b) => {
  const n = b.t === "imgs" ? LAYOUTS[b.layout]?.slots.length || 1 : b.t === "side" ? 1 : b.t === "ba" ? 2 : 0;
  return ((b.imgs || []) as Img[]).slice(0, n);
})].filter((i) => i?.url);

// Texte complet, sans mise en forme : recherche, temps de lecture, conseils.
export function docText(d: Doc): string {
  return [d.lead, ...d.blocks.map((b) => [b.title, b.text, ...(b.qa || []).flatMap((x: any) => [x.q, x.a])].filter((x) => b.t !== "cta" && x).map(plain).join("\n"))].filter(Boolean).join("\n\n");
}
const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

// --- Rendu -----------------------------------------------------------------------------------
export function renderArticle(raw: any, x: Ctx): string {
  const d = normalize(raw), c = d.colors, ar = x.lang === "ar";
  const mk = (k: string) => (x.live ? "" : ` data-f="${k}"`);
  const hint = (b: Block, fb: string) => (x.live ? "" : `<span class="ar-hint">${esc(b.hint || fb)}</span>`);
  const pic = (i: Img | undefined, s: Spec, cls = "") => {
    const url = safeUrl(i?.url);
    if (!url && x.live) return "";
    return url ? `<img class="ar-ph ${cls}" style="--r:${s.r}" src="${esc(url)}" alt="${esc(i!.alt)}" loading="lazy" decoding="async">` : `<div class="ar-ph ${cls}" style="--r:${s.r}">Photo ${s.ratio}</div>`;
  };
  const fig = (i: Img | undefined, s: Spec) => { const p = pic(i, s); return p ? `<figure>${p}${i?.cap ? `<figcaption>${esc(i.cap)}</figcaption>` : ""}</figure>` : ""; };
  const h2s = d.blocks.filter((b) => b.t === "h2" && b.text);
  const anchor = (b: Block) => slugify(b.text) || b.id;

  const one = (b: Block): string => {
    const im: Img[] = b.imgs || [], text = cleanRich(b.text);
    switch (b.t) {
      case "p": return text ? `<p class="ar-p">${text}</p>` : hint(b, "Votre texte…");
      case "h2": return b.text ? `<h2 id="${esc(anchor(b))}">${esc(b.text)}</h2>` : hint(b, "Titre de partie");
      case "h3": return b.text ? `<h3>${esc(b.text)}</h3>` : hint(b, "Sous-titre");
      case "quote": return text ? `<blockquote>${text}${b.by ? `<cite>${esc(b.by)}</cite>` : ""}</blockquote>` : hint(b, "Citation");
      case "list": { const l = String(b.text || "").split("\n").filter((s) => s.trim()), tag = b.num ? "ol" : "ul"; return l.length ? `<${tag}>${l.map((s) => `<li>${esc(s.trim())}</li>`).join("")}</${tag}>` : hint(b, "Une ligne par point"); }
      case "tip": return text || !x.live ? `<aside class="ar-tip"><b>◆ ${esc(b.title)}</b><p>${text || hint(b, "Votre conseil…")}</p></aside>` : "";
      case "imgs": { const l = LAYOUTS[b.layout] || LAYOUTS.solo, f = l.slots.map((s, i) => fig(im[i], s)).join(""); return f ? `<div class="ar-imgs ar-${esc(b.layout)}">${f}</div>` : ""; }
      case "side": return `<div class="ar-side${b.left ? " ar-left" : ""}">${fig(im[0], SIDE)}<p class="ar-p">${text || hint(b, "Le texte à côté de la photo…")}</p></div>`;
      case "ba": {
        if (x.live && !(im[0]?.url && im[1]?.url)) return im[0]?.url || im[1]?.url ? `<div class="ar-imgs">${fig(im[0], SIDE)}${fig(im[1], SIDE)}</div>` : "";
        return `<div class="ar-ba" style="--p:50%"><div>${pic(im[1], SIDE)}</div><div class="ar-top">${pic(im[0], SIDE)}</div><span>${esc(b.a)}</span><span>${esc(b.b)}</span><i></i><input type="range" min="0" max="100" value="50" aria-label="Comparer ${esc(b.a)} et ${esc(b.b)}"></div>`;
      }
      case "video": {
        const s = VIDEOS[b.fmt] || VIDEOS.wide, y = ytId(b.yt), f = safeUrl(b.file?.url), st = `style="--r:${s.r}"`, name = esc(b.cap || d.title);
        const v = y
          ? x.live ? `<iframe class="ar-ph" ${st} src="https://www.youtube-nocookie.com/embed/${y}" title="${name}" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>` : `<div class="ar-ph ar-yt" ${st}><img src="https://i.ytimg.com/vi/${y}/hqdefault.jpg" alt=""><span>▶ YouTube</span></div>`
          : f ? `<video class="ar-ph" ${st} src="${esc(f)}" controls playsinline preload="metadata" aria-label="${name}"></video>` : x.live ? "" : `<div class="ar-ph" ${st}>▶ Vidéo ${s.ratio}</div>`;
        return v ? `<figure class="ar-video ar-v-${b.fmt === "tall" ? "tall" : "wide"}">${v}${b.cap ? `<figcaption>${esc(b.cap)}</figcaption>` : ""}</figure>` : "";
      }
      case "products": {
        const l = (b.ids as string[]).map((id) => x.products?.find((p) => p._id === id)).filter(Boolean) as Product[];
        if (!l.length) return hint(b, "Choisissez jusqu’à 3 bijoux à gauche");
        return `<section class="ar-shop"><h3>${esc(b.title)}</h3><div>${l.map((p) => `<a href="/produit/${esc(p._id)}">${safeUrl(p.imageUrl) ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.name)}" loading="lazy">` : ""}<b>${esc(p.name)}</b><span>${dh(p.price)}</span></a>`).join("")}</div></section>`;
      }
      case "cta": return b.text ? `<p class="ar-c"><a class="ar-cta" href="${esc(safeHref(b.href) || "/catalogue")}">${esc(b.text)}</a></p>` : "";
      case "faq": {
        const l = (b.qa as any[]).filter((q) => q.q && (q.a || !x.live));
        return l.length ? `<section class="ar-faq"><h2 id="${esc(anchor({ ...b, text: b.title }))}">${esc(b.title)}</h2>${l.map((q) => `<details${x.live ? "" : " open"}><summary>${esc(q.q)}</summary><p>${esc(q.a)}</p></details>`).join("")}</section>` : hint(b, "Questions fréquentes : écrivez une question et sa réponse à gauche");
      }
    }
  };
  const min = Math.max(1, Math.round(words(docText(d)) / 200));
  const date = new Date(x.date || Date.now()), day = (v: Date) => v.toLocaleDateString(ar ? "ar" : "fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Casablanca" });
  const upd = x.updated && new Date(x.updated).getTime() - date.getTime() > 2 * 864e5 ? ` · Mis à jour le ${day(new Date(x.updated))}` : "";
  const url = encodeURIComponent(`${x.siteUrl || ""}/blog/${x.slug}`), s = d.sign;
  const share = d.share ? `<nav class="ar-share"${mk("sign")} aria-label="Partager"><span>${ar ? "شارك" : "Partager"}</span><a href="https://wa.me/?text=${encodeURIComponent(d.title + " ")}${url}" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.facebook.com/sharer/sharer.php?u=${url}" target="_blank" rel="noopener">Facebook</a><a href="https://www.pinterest.com/pin/create/button/?url=${url}${d.cover.url ? `&media=${encodeURIComponent(d.cover.url)}` : ""}&description=${encodeURIComponent(d.title)}" target="_blank" rel="noopener">Pinterest</a></nav>` : "";
  const st = `--pg:${c.page};--ed:${c.edge};--ti:${c.title};--tx:${c.text};--ac:${c.accent};--al:${readable(c.accent, c.page)};--aci:${on(c.accent)}`;
  return `<div class="ar" style="${st}"${ar ? ' dir="rtl" lang="ar"' : ""}><article>
    <header><div class="ar-kick">${[x.category, day(date) + upd, ar ? `${min} د` : `${min} min de lecture`].filter(Boolean).map(esc).join(" · ")}</div>
    <h1${mk("title")}>${esc(d.title) || (x.live ? "" : "Votre titre")}</h1>
    ${d.cover.url || !x.live ? `<figure class="ar-cover"${mk("cover")}>${pic(d.cover, COVER).replace('loading="lazy"', 'fetchpriority="high"')}${d.cover.cap ? `<figcaption>${esc(d.cover.cap)}</figcaption>` : ""}</figure>` : ""}
    ${d.lead || !x.live ? `<p class="ar-lead"${mk("lead")}>${esc(d.lead) || "Votre accroche en deux phrases…"}</p>` : ""}</header>
    ${d.toc && h2s.length > 1 ? `<nav class="ar-toc"${mk("lead")} aria-label="Sommaire"><b>${ar ? "المحتوى" : "Dans cet article"}</b><ol>${h2s.map((b) => `<li><a href="#${esc(anchor(b))}">${esc(b.text)}</a></li>`).join("")}</ol></nav>` : ""}
    ${d.blocks.map((b) => { const i = one(b); return i ? `<div class="ar-b"${mk("b:" + b.id)}>${i}</div>` : x.live ? "" : `<div class="ar-b"${mk("b:" + b.id)}>${hint(b, BLOCKS[b.t].label)}</div>`; }).join("\n")}
    ${s.name ? `<footer class="ar-sign"${mk("sign")}>${s.photo.url ? pic(s.photo, AVATAR) : ""}<div><b>${esc(s.name)}</b>${s.role ? `<span>${esc(s.role)}</span>` : ""}${s.bio ? `<p>${esc(s.bio)}</p>` : ""}</div></footer>` : ""}
    ${share}
    ${!x.live && d.comments ? `<div class="ar-com"${mk("sign")}><b>Commentaires</b><p>Vos lecteurs écrivent ici.</p></div>` : ""}
  </article></div>`;
}

// Données structurées lues par Google : article, auteur, fil d'Ariane et questions.
export function articleJsonLd(raw: any, x: Ctx): string {
  const d = normalize(raw), site = x.siteUrl || "", url = `${site}/blog/${x.slug}`;
  const faq = d.blocks.filter((b) => b.t === "faq").flatMap((b) => b.qa as any[]).filter((q) => q.q && q.a);
  const graph: any[] = [
    {
      "@type": "BlogPosting", headline: d.title, description: d.seo.desc || d.lead, image: allImages(d).map((i) => i.url), datePublished: x.date, dateModified: x.updated || x.date, inLanguage: x.lang || "fr", mainEntityOfPage: url,
      author: { "@type": d.sign.name === x.brand ? "Organization" : "Person", name: d.sign.name || x.brand, ...(d.sign.role && d.sign.name !== x.brand ? { jobTitle: d.sign.role } : {}), ...(d.sign.bio ? { description: d.sign.bio } : {}) },
      publisher: { "@type": "Organization", name: x.brand, url: site, logo: { "@type": "ImageObject", url: `${site}/logo-oe.png` } },
    },
    { "@type": "BreadcrumbList", itemListElement: [["Accueil", `${site}/`], ["Journal", `${site}/blog`], [d.title, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
  ];
  // Vidéos de l'article, pour l'onglet Vidéos de Google.
  for (const b of d.blocks) {
    const y = b.t === "video" ? ytId(b.yt) : "", f = b.t === "video" && !y ? safeUrl(b.file?.url) : "", thumb = y ? `https://i.ytimg.com/vi/${y}/hqdefault.jpg` : d.cover.url;
    if ((y || f) && thumb) graph.push({ "@type": "VideoObject", name: b.cap || d.title, description: b.cap || d.lead || d.title, thumbnailUrl: thumb, uploadDate: x.date, ...(y ? { embedUrl: `https://www.youtube.com/embed/${y}` } : { contentUrl: f }) });
  }
  if (faq.length) graph.push({ "@type": "FAQPage", mainEntity: faq.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })) });
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

export type Check = { ok: boolean; label: string; help: string; go: string };
export function seoChecks(d: Doc, slug: string): Check[] {
  const has = (s: string) => { const k = fold(d.seo.keyword).trim(); return !!k && fold(plain(s)).replace(/[^a-z0-9\u0600-\u06ff]+/g, " ").includes(k.replace(/[^a-z0-9\u0600-\u06ff]+/g, " ")); };
  const t = d.seo.title || d.title, desc = d.seo.desc || d.lead, n = words(docText(d)), imgs = allImages(d), b = d.blocks;
  const links = b.some((z) => (z.t === "products" && z.ids.some(Boolean)) || (z.t === "cta" && /^\//.test(z.href)) || /href="\//.test(String(z.text || "")));
  const firstH = b.find((z) => z.t === "h2");
  return [
    { ok: !!d.seo.keyword.trim(), label: "Une expression recherchée est choisie", help: "Ce que vos clients tapent dans Google, ex. « collier de perles Maroc ».", go: "" },
    { ok: has(d.title), label: "L’expression est dans le titre", help: "Placez-la plutôt au début.", go: "title" },
    { ok: has(d.lead), label: "L’expression est dans l’accroche", help: "Les deux premières phrases comptent.", go: "lead" },
    { ok: b.some((z) => z.t === "h2" && has(z.text)), label: "L’expression est dans un titre de partie", help: "Une fois suffit, n’en abusez pas.", go: firstH ? "b:" + firstH.id : "" },
    { ok: has(slug.replace(/-/g, " ")), label: "L’expression est dans l’adresse de la page", help: "Modifiable en haut de l’écran, avant publication.", go: "" },
    { ok: t.length >= 25 && t.length <= 60, label: `Titre Google : ${t.length} caractères`, help: "Entre 25 et 60 pour limiter les coupures.", go: "" },
    { ok: desc.length >= 110 && desc.length <= 160, label: `Description Google : ${desc.length} caractères`, help: "Entre 110 et 160.", go: "" },
    { ok: n >= 600, label: `${n} mots`, help: "Repère : 600 mots utiles. Inutile de remplir pour remplir.", go: "" },
    { ok: b.filter((z) => z.t === "h2" && z.text).length >= 2, label: "Au moins deux titres de partie", help: "Ils créent aussi le sommaire.", go: "" },
    { ok: imgs.length > 0 && imgs.every((i) => i.alt?.trim()), label: "Chaque photo est décrite", help: "Google Images lit ces descriptions.", go: d.cover.url && !d.cover.alt ? "cover" : "" },
    { ok: links, label: "Un lien vers votre boutique", help: "Ajoutez un bloc « Bijoux de la boutique » ou un bouton.", go: "" },
    { ok: !!(d.sign.name && d.sign.bio), label: "Signature avec présentation", help: "Dites qui écrit et son expérience du métier.", go: "sign" },
  ];
}

export const ARTICLE_CSS = `
.ar,.ar *{box-sizing:border-box}
.ar{background:var(--ed);padding:clamp(10px,3cqi,28px);container-type:inline-size;font-family:var(--font-jost,Jost),system-ui,sans-serif;color:var(--tx);line-height:1.75;font-size:17px}
.ar-font,.ar-font *{font-family:inherit!important}
.ar article{background:var(--pg);max-width:820px;margin:0 auto;padding:26px 20px;border-radius:6px;overflow:hidden}
.ar h1,.ar h2,.ar h3,.ar blockquote,.ar-lead{font-family:var(--font-cormorant,'Cormorant Garamond'),Georgia,serif;color:var(--ti);line-height:1.18;font-weight:600;margin:0}
.ar h1{font-size:38px;text-align:center;text-wrap:balance}.ar h2{font-size:29px;scroll-margin-top:90px}.ar h3{font-size:23px}
.ar p{margin:0}.ar-p{overflow-wrap:break-word}
.ar a{color:var(--al)}
.ar-kick{font-size:12px;letter-spacing:.08em;text-align:center;margin-bottom:8px;opacity:.85}
.ar figure{margin:0}.ar figcaption{font-size:13px;opacity:.8;text-align:center;padding-top:6px;line-height:1.4}
.ar-cover{margin-top:18px!important}
.ar-lead{font-size:22px;margin:18px auto 0!important;text-align:center;max-width:620px;line-height:1.4!important}
.ar-ph{display:flex;width:100%;aspect-ratio:var(--r);object-fit:cover;align-items:center;justify-content:center;background:linear-gradient(135deg,color-mix(in srgb,var(--ac) 22%,#fff),#fff);color:#3a3226;font-size:12px;letter-spacing:.1em;border-radius:6px}
.ar-b{margin-top:22px}.ar-b:has(>h2){margin-top:38px}
.ar-hint{display:block;border:1px dashed var(--ac);border-radius:6px;padding:10px;font:italic 15px/1.5 var(--font-jost,Jost),system-ui,sans-serif;opacity:.75}
.ar-toc{margin-top:24px;border:1px solid color-mix(in srgb,var(--ac) 45%,transparent);border-radius:6px;padding:14px 18px;font-size:15px}
.ar ol,.ar ul{margin:8px 0 0;padding-inline-start:24px}.ar ol{list-style:decimal}.ar ul{list-style:disc}.ar li{margin:5px 0;padding-inline-start:4px}.ar li::marker{color:var(--ac);font-weight:600}
.ar blockquote{font-size:27px;font-style:italic;text-align:center;padding:18px 10px;border-block:1px solid var(--ac)}
.ar cite{display:block;font:normal 14px var(--font-jost,Jost),system-ui,sans-serif;margin-top:8px}
.ar-tip{border-radius:6px;background:color-mix(in srgb,var(--ac) 12%,var(--pg));padding:16px 18px}.ar-tip>b{color:var(--ti)}
.ar-imgs{display:grid;gap:10px}.ar-duo{grid-template-columns:1fr 1fr}.ar-trio{grid-template-columns:repeat(3,1fr)}
.ar-mosaique{grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr}.ar-mosaique figure:first-child{grid-row:1/3}.ar-mosaique figure{min-height:0;display:flex;flex-direction:column}.ar-mosaique .ar-ph{flex:1;min-height:0}
.ar-polaroid{grid-template-columns:repeat(3,1fr);padding:12px 4px;gap:4px}.ar-polaroid figure{background:#fff;color:#2a2519;padding:7px 7px 16px;box-shadow:0 5px 18px #0003;transform:rotate(-4deg);transition:transform .25s}.ar-polaroid figure:nth-child(2){transform:rotate(3deg) translateY(10px);z-index:1}.ar-polaroid figure:nth-child(3){transform:rotate(-2deg)}.ar-polaroid figure:hover{transform:scale(1.06);z-index:2}.ar-polaroid .ar-ph{border-radius:0}
.ar-pano{margin-inline:-20px}.ar-pano .ar-ph{border-radius:0}
.ar-side::after{content:"";display:block;clear:both}.ar-side figure{float:inline-end;width:44%;margin-inline-start:18px;margin-bottom:8px}.ar-left figure{float:inline-start;margin-inline:0 18px}
.ar-ba{position:relative;max-width:460px;margin:0 auto;direction:ltr}.ar-ba .ar-top{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--p)) 0 0)}.ar-ba .ar-top .ar-ph{background-color:#eee;height:100%}
.ar-ba>i{position:absolute;top:0;bottom:0;left:var(--p);width:3px;margin-left:-1px;background:#fff;box-shadow:0 0 6px #0006;pointer-events:none}.ar-ba>i::after{content:"↔";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:40px;height:40px;border-radius:50%;background:#fff;color:#2a2519;display:flex;align-items:center;justify-content:center;font-style:normal;box-shadow:0 2px 8px #0004}
.ar-ba>span{position:absolute;bottom:10px;left:10px;background:#000a;color:#fff;font-size:12px;padding:3px 9px;border-radius:4px;z-index:1;pointer-events:none}.ar-ba>span+span{left:auto;right:10px}
.ar-ba input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;margin:0;touch-action:pan-y}.ar-ba:focus-within{outline:3px solid var(--ac)}
.ar iframe.ar-ph{border:0;background:#000}.ar video.ar-ph{background:#000;object-fit:contain}.ar-v-tall{max-width:340px;margin:0 auto!important}.ar-yt{position:relative;overflow:hidden}.ar-yt img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ar-yt span{position:relative;background:#000b;color:#fff;padding:8px 16px;border-radius:6px;font-size:15px}
.ar-shop{border-block:1px solid color-mix(in srgb,var(--ac) 45%,transparent);padding:18px 0;text-align:center}.ar-shop>div{display:flex;justify-content:center;gap:12px;margin-top:12px}.ar-shop a{flex:1;max-width:200px;text-decoration:none;color:var(--tx);font-size:14px;line-height:1.35}.ar-shop img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;margin-bottom:6px}.ar-shop b,.ar-shop span{display:block}.ar-shop b{font-weight:500}.ar-shop span{color:var(--al);font-weight:600}
.ar-c{text-align:center}.ar .ar-cta{display:inline-block;background:var(--ac);color:var(--aci);border-radius:8px;padding:13px 26px;text-decoration:none;font-weight:600;font-size:15px}
.ar-faq details{border-bottom:1px solid color-mix(in srgb,var(--ac) 40%,transparent);padding:12px 0}.ar-faq summary{cursor:pointer;font-weight:600;color:var(--ti)}.ar-faq details p{padding-top:8px}
.ar-sign{display:flex;gap:16px;align-items:center;margin-top:36px;padding-top:20px;border-top:1px solid color-mix(in srgb,var(--ac) 45%,transparent)}.ar-sign .ar-ph{width:76px;flex:none;border-radius:50%}.ar-sign b{font-family:var(--font-cormorant,'Cormorant Garamond'),Georgia,serif;font-size:24px;font-style:italic;color:var(--al);line-height:1.1}.ar-sign span{display:block;font-size:13px}.ar-sign p{font-size:15px;line-height:1.5;margin-top:4px}
.ar-share{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin-top:18px;font-size:14px}.ar-share a{padding:6px 0}
.ar-com{margin-top:22px;border:1px dashed var(--ac);border-radius:6px;padding:14px;font-size:14px}
@container (min-width:640px){.ar article{padding:44px 56px}.ar h1{font-size:54px}.ar h2{font-size:35px}.ar-lead{font-size:26px}.ar-pano{margin-inline:-56px}.ar-polaroid{gap:14px;padding:16px}}
`;
