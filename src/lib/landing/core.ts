// Moteur des landing pages : champs, couleurs et rendu HTML des 4 modèles.
// Utilisé à l'identique par la page publique (/promo/[slug]) et par l'éditeur de l'admin.
// Tout texte saisi passe par esc(), toute couleur par hex() et tout lien par safeHref()/safeUrl().

export type TemplateKey = "mars" | "noel" | "mariage" | "unique";
export type SlotType = "main" | "square" | "wide" | "video";
export type Colors = { page: string; tone: "clair" | "profond"; btn: string };
export type Media = { url: string; warn?: string[]; info?: string };
export type LandingContent = { fields: Record<string, string>; colors: Colors; media: Record<string, Media> };

// Formats demandés à côté de chaque fichier à charger (max en Ko).
export const SPEC: Record<SlotType, { r: string; ratio: string; size: string; min: number; max: number }> = {
  main: { r: "4/5", ratio: "4:5", size: "1080 × 1350", min: 700, max: 500 },
  square: { r: "1/1", ratio: "1:1", size: "1080 × 1080", min: 600, max: 300 },
  wide: { r: "16/9", ratio: "16:9", size: "1920 × 1080", min: 1200, max: 600 },
  video: { r: "4/5", ratio: "4:5", size: "1080 × 1350", min: 720, max: 20480 },
};

// --- Couleurs --------------------------------------------------------------------------------
export const ORIGIN: Colors = { page: "origine", tone: "clair", btn: "auto" };

type Hue = { label: string; c: string; deep: string; tint: string; soft: string; pair: string; show?: string };
// c = couleur lisible sur fond clair, show = teinte vive si elle diffère (safran),
// pair = couleur de bouton conseillée avec cette couleur de page.
export const HUES: Record<string, Hue> = {
  violet: { label: "Violet", c: "#5B2A86", deep: "#2E1248", tint: "#F6F0FA", soft: "#E8DAF3", pair: "#F4A300" },
  mauve: { label: "Mauve", c: "#84509C", deep: "#43254F", tint: "#FBF5FC", soft: "#F0DFF4", pair: "#5B2A86" },
  orange: { label: "Orange", c: "#B84A0E", deep: "#5A2206", tint: "#FFF6EF", soft: "#FFE2CC", pair: "#0F3D91" },
  safran: { label: "Safran", c: "#8A5A00", deep: "#4A3000", tint: "#FFFAEC", soft: "#FFEBB8", pair: "#046A38", show: "#F4A300" },
  vert: { label: "Vert royal", c: "#046A38", deep: "#03351D", tint: "#F3FAF6", soft: "#D6ECE0", pair: "#F4A300" },
  saphir: { label: "Bleu saphir", c: "#0F3D91", deep: "#081F4D", tint: "#F3F6FD", soft: "#D9E4F9", pair: "#D2601A" },
};
export const BUTTONS: { label: string; hex: string }[] = [
  { label: "Violet", hex: "#5B2A86" },
  { label: "Mauve", hex: "#9A6BB5" },
  { label: "Orange", hex: "#D2601A" },
  { label: "Safran", hex: "#F4A300" },
  { label: "Vert royal", hex: "#046A38" },
  { label: "Bleu saphir", hex: "#0F3D91" },
  { label: "Or", hex: "#F0CF7E" },
];

const isHex = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function mix(a: string, b: string, t: number): string {
  const x = rgb(a), y = rgb(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
function lum(h: string) {
  const [r, g, b] = rgb(h).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
export const onColor = (h: string) => (contrast(h, "#ffffff") >= contrast(h, "#1a1710") ? "#ffffff" : "#1a1710");

function hueFrom(hex: string): Hue {
  let c = hex;
  const tint = mix(hex, "#ffffff", 0.94);
  for (let i = 0; i < 20 && contrast(c, tint) < 4.6; i++) c = mix(c, "#000000", 0.08);
  return { label: "Personnalisée", c, deep: mix(hex, "#000000", 0.68), tint, soft: mix(hex, "#ffffff", 0.8), pair: c };
}

export type Palette = { bg: string; ink: string; ac: string; ac2: string; soft: string; soft2: string; btn: string; btni: string; op: string; opi: string; f: string[] };
type Base = Omit<Palette, "btni" | "opi">;
const ORIGINS: Record<TemplateKey, Base> = {
  mars: { bg: "#fdf3f3", ink: "#4a1f2e", ac: "#c4647c", ac2: "#6d4596", soft: "#f8dbe4", soft2: "#e9dcf5", btn: "#9c3552", op: "#F4A300", f: ["#e58aa8", "#9b6fc0", "#f3bfd0", "#c9a9e0"] },
  noel: { bg: "#3d0c18", ink: "#f8eedc", ac: "#f0cf7e", ac2: "#f0cf7e", soft: "#561a28", soft2: "#561a28", btn: "#f0cf7e", op: "#F4A300", f: [] },
  mariage: { bg: "#fbf8f2", ink: "#3a2f1c", ac: "#8a6d47", ac2: "#8a6d47", soft: "#f1e8d6", soft2: "#f1e8d6", btn: "#8a6d47", op: "#F4A300", f: [] },
  unique: { bg: "#F8FCFA", ink: "#2a2519", ac: "#046A38", ac2: "#046A38", soft: "#d8e8df", soft2: "#d8e8df", btn: "#046A38", op: "#F4A300", f: [] },
};

export function palette(k: TemplateKey, colors?: Partial<Colors>): Palette {
  const c = { ...ORIGIN, ...(colors || {}) };
  const hue = HUES[c.page] || (isHex(c.page) ? hueFrom(c.page) : null);
  let p: Base;
  if (!hue) p = { ...ORIGINS[k] };
  else {
    const pairTint = mix(hue.pair, "#ffffff", 0.84);
    const full = hue.show || hue.c, ink = onColor(full) === "#ffffff" ? "#ffffff" : hue.deep;
    if (c.tone === "profond") {
      // Fond entièrement coloré : accents et bouton éclaircis ou foncés jusqu'à rester lisibles.
      let ac = mix(full, ink, 0.78);
      for (let i = 0; i < 20 && contrast(ac, full) < 4.5; i++) ac = mix(ac, ink, 0.3);
      const light = mix(full, ink, 0.86);
      p = { bg: full, ink, ac, ac2: ac, soft: mix(full, hue.deep, ink === "#ffffff" ? 0.35 : 0.1), soft2: mix(full, hue.deep, ink === "#ffffff" ? 0.18 : 0.05), btn: contrast(hue.pair, full) >= 2.5 ? hue.pair : light, op: light, f: [mix(full, "#ffffff", 0.72), mix(hue.pair, "#ffffff", 0.35), mix(full, "#ffffff", 0.45), mix(full, "#ffffff", 0.85)] };
    } else p = { bg: hue.tint, ink: hue.deep, ac: hue.c, ac2: hue.c, soft: hue.soft, soft2: pairTint, btn: hue.pair, op: full, f: [full, hue.pair, mix(full, "#ffffff", 0.55), mix(hue.pair, "#ffffff", 0.5)] };
  }
  if (isHex(c.btn)) p.btn = c.btn;
  return { ...p, btni: onColor(p.btn), opi: onColor(p.op) };
}

// --- Modèles ---------------------------------------------------------------------------------
const day = (d: number) => dayMa(new Date(Date.now() + d * 864e5));
// Date du jour au Maroc (AAAA-MM-JJ), quel que soit le fuseau du serveur.
export function dayMa(d = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Casablanca", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
const OP_KEYS = ["op", "kind", "value", "start", "end", "scope", "qty"];
export const isOpField = (k: string) => OP_KEYS.includes(k);
const opFields = () => ({ op: "aucune", kind: "pct", value: "20", start: day(0), end: day(14), scope: "Sur une sélection de bijoux", qty: "10" });
const FOOT = "Livraison 35 DH partout au Maroc\nPaiement à la livraison";

export type Slot = [id: string, label: string, type: SlotType];
export const TEMPLATES: Record<TemplateKey, { name: string; note: string; ops: boolean; slots: Slot[]; f: Record<string, string> }> = {
  mars: {
    name: "8 Mars", note: "Magazine en alternance, fleurs", ops: true,
    slots: [["hero", "Photo principale", "main"], ["i1", "Photo perles", "square"], ["i2", "Photo tourmaline", "square"], ["i3", "Photo émeraude", "square"]],
    f: {
      number: "8", kicker: "8 Mars · Journée des femmes", title: "Pour elles", tagline: "Une perle, une pierre, un éclat pour chacune des femmes qui comptent.",
      section1: "Une pierre pour chacune", items: "Perles : 790 : La douceur\nTourmaline : 1200 : La couleur\nÉmeraude : 2400 : La force", cta: "Offrir un éclat", ctaLink: "/catalogue", foot: FOOT,
    },
  },
  noel: {
    name: "Fin d’année", note: "Guide cadeaux par budget", ops: true,
    slots: [["hero", "Bannière", "wide"], ...[1, 2, 3, 4, 5, 6].map((i): Slot => ["i" + i, "Photo cadeau " + i, "square"])],
    f: {
      kicker: "Fêtes de fin d’année", title: "Sous une pluie d’étoiles", tagline: "Le bon cadeau selon votre budget.", tier1: "500", tier2: "1500",
      items: "Boucles en perles : 390\nBracelet argent : 450\nCollier de perles : 900\nBague tourmaline : 1200\nBague émeraude : 2400\nPendentif diamant : 4900",
      deadline: "", cta: "Trouver le cadeau", ctaLink: "/catalogue", foot: FOOT,
    },
  },
  mariage: {
    name: "Mariage & fiançailles", note: "Coffret parure et bagues", ops: true,
    slots: [["hero", "Photo de la parure", "main"], ["p1", "Photo collier", "square"], ["p2", "Photo boucles", "square"], ["p3", "Photo bague", "square"], ["r1", "Bague de fiançailles 1", "main"], ["r2", "Bague de fiançailles 2", "main"]],
    f: {
      kicker: "Mariage & fiançailles", title: "Le plus beau oui", tagline: "Parures et bagues pour vos grands jours.", section1: "La parure",
      items: "Collier : 2900\nBoucles : 900\nBague : 1500", setPrice: "4900", separate: "Chaque pièce est aussi vendue séparément.",
      section2: "Fiançailles", rings: "Solitaire diamant : 6500\nBague émeraude : 3200", cta: "Prendre rendez-vous", ctaLink: "/contact", foot: FOOT,
    },
  },
  unique: {
    name: "Pièce unique sur mesure", note: "Récit avec vidéo, devis", ops: false,
    slots: [["video", "Vidéo (MP4, 15 à 30 s)", "video"], ["i1", "Photo détail 1", "square"], ["i2", "Photo détail 2", "square"]],
    f: {
      kicker: "Sur mesure", title: "Votre pièce, unique au monde", tagline: "Vous l’imaginez, nous la façonnons à la main.",
      story: "Racontez ici une création : l’idée du client, la pierre choisie, le geste de l’artisan.", section1: "Comment ça se passe",
      steps: "Vous nous racontez votre idée\nNous vous proposons un dessin et un devis\nNous façonnons la pièce\nVous la recevez chez vous",
      quote: "Une pierre, une main, une seule histoire.", cta: "Demander un devis", ctaLink: "/sur-mesure", foot: FOOT,
    },
  },
};
export const TEMPLATE_KEYS = Object.keys(TEMPLATES) as TemplateKey[];
export const isTemplate = (k: unknown): k is TemplateKey => typeof k === "string" && TEMPLATE_KEYS.includes(k as TemplateKey);

export const OPS: Record<string, string> = { aucune: "Aucune", promo: "Promotion / réduction", ete: "Soldes d’été", hiver: "Soldes d’hiver", bf: "Black Friday / Cyber Monday", flash: "Vente flash" };

export function defaultContent(k: TemplateKey): LandingContent {
  return { fields: { ...TEMPLATES[k].f, ...(TEMPLATES[k].ops ? opFields() : {}) }, colors: { ...ORIGIN }, media: {} };
}
export function withDefaults(k: TemplateKey, c: any): LandingContent {
  const d = defaultContent(k);
  return { fields: { ...d.fields, ...(c?.fields || {}) }, colors: { ...d.colors, ...(c?.colors || {}) }, media: { ...(c?.media || {}) } };
}

// Ordre des réglages dans l'éditeur = ordre d'apparition dans la page, de haut en bas.
// "m:x" = fichier, "items:0" = première ligne du champ items (avec sa photo).
export const ORDER: Record<TemplateKey, string[]> = {
  mars: ["number", "kicker", "title", "tagline", "m:hero", "section1", "items:0", "items:1", "items:2", "cta", "foot"],
  noel: ["m:hero", "kicker", "title", "tagline", "tiers", "items:0", "items:1", "items:2", "items:3", "items:4", "items:5", "deadline", "cta", "foot"],
  mariage: ["m:hero", "kicker", "title", "tagline", "section1", "items:0", "items:1", "items:2", "setPrice", "separate", "cta", "section2", "rings:0", "rings:1", "foot"],
  unique: ["m:video", "kicker", "title", "tagline", "cta", "story", "m:i1", "m:i2", "section1", "steps", "quote", "foot"],
};
// Photo rattachée à une ligne : items:0 → i1 (ou p1 pour la parure), rings:0 → r1.
export const rowSlot = (k: TemplateKey, key: string) => { const [f, i] = key.split(":"); return (f === "rings" ? "r" : k === "mariage" ? "p" : "i") + (Number(i) + 1); };
export const rowCells = (v: string, i: number) => { const r = String(v || "").split("\n").filter((x) => x.trim())[i]; return r ? r.split(":").map((y) => y.trim()) : []; };

// --- Rendu -----------------------------------------------------------------------------------
type F = Record<string, string>;
export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const safeHref = (v: unknown) => { const s = String(v || "").trim(); return /^(https?:\/\/|\/(?!\/)|#|tel:|mailto:)/i.test(s) ? s : "/catalogue"; };
const safeUrl = (v: unknown) => { const s = String(v || ""); return /^(https?:|blob:|\/(?!\/))/i.test(s) ? s : ""; };
export const dh = (v: unknown) => Number(v).toLocaleString("fr-FR") + " DH";
const fr = (d: string) => (d ? d.split("-").reverse().join("/") : "…");
const lines = (t: unknown) => String(t || "").split("\n").filter((x) => x.trim()).map((x) => x.split(":").map((y) => y.trim()));
export const isSoldes = (d: F) => d.op === "ete" || d.op === "hiver";

// Message expliquant pourquoi une opération n'est pas affichée ("" si tout est en ordre).
// Loi 31-08, art. 54-55 : dates de début et de fin, et biens concernés, obligatoires pour des soldes.
export function opIssue(d: F): string {
  if (!d.op || d.op === "aucune") return "";
  if (!d.start || !d.end || d.end < d.start) return "Indiquez une date de début et une date de fin valides.";
  if (d.end < dayMa()) return "Cette opération est terminée.";
  if (!(Number(d.value) > 0)) return "Indiquez la valeur de la remise.";
  if (isSoldes(d) && !String(d.scope || "").trim()) return "Indiquez les produits concernés.";
  return "";
}
type Ctx = { k: TemplateKey; d: F; m: Record<string, Media>; live: boolean };
export function opActive(d: F, live: boolean) {
  return !!d.op && d.op !== "aucune" && !opIssue(d) && (!live || d.start <= dayMa());
}
export const opRate = (d: F) => (d.kind === "pct" ? `-${Math.min(Number(d.value), 90)} %` : `-${dh(d.value)}`);
export const opName = (d: F) => (d.op === "promo" ? "Promotion" : d.op === "bf" ? "Black Friday" : OPS[d.op] || "");

// Repère reliant un élément de la page à son réglage dans l'éditeur (absent de la page publique).
const mk = (x: Ctx, key: string) => (x.live ? "" : ` data-f="${key}"`);

const newPrice = ({ d, live }: Ctx, p: number) =>
  !opActive(d, live) ? p : Math.max(0, Math.round(d.kind === "pct" ? p * (1 - Math.min(Number(d.value), 90) / 100) : p - Number(d.value)));
const price = (x: Ctx, p: unknown) => {
  const v = Number(p);
  if (!v) return "";
  const n = newPrice(x, v);
  return `<div class="lp-price">${n < v ? `<s>${dh(v)}</s>` : ""}<strong>${dh(n)}</strong></div>`;
};
export function countHtml(end: string): string {
  const s = Math.max(0, Math.floor((new Date(end + "T23:59:59").getTime() - Date.now()) / 1000));
  const parts: [number, string][] = [[Math.floor(s / 86400), "jours"], [Math.floor(s / 3600) % 24, "heures"], [Math.floor(s / 60) % 60, "min"], [s % 60, "sec"]];
  return parts.map(([n, l]) => `<div><b>${String(n).padStart(2, "0")}</b><i>${l}</i></div>`).join("");
}
const banner = (x: Ctx) => {
  const { d, live } = x;
  if (!opActive(d, live)) return "";
  const days = Math.round((new Date(d.end).getTime() - new Date(d.start).getTime()) / 864e5) + 1;
  return `<div class="lp-op"${mk(x, "op")}><b>${esc(opName(d))} ${opRate(d)}</b><span>Du ${esc(fr(d.start))} au ${esc(fr(d.end))} (${days} jour${days > 1 ? "s" : ""})${d.scope ? " · " + esc(d.scope) : ""}${d.op === "flash" && Number(d.qty) ? ` · ${Number(d.qty)} pièces seulement` : ""}</span>${d.op === "flash" || d.op === "bf" ? `<div class="lp-count" data-end="${esc(d.end)}">${countHtml(d.end)}</div>` : ""}</div>`;
};
const ph = (x: Ctx, id: string, alt: string, label = "Photo") => {
  const { k, m, live } = x;
  const slot = TEMPLATES[k].slots.find((x) => x[0] === id)!;
  const sp = SPEC[slot[2]];
  const url = safeUrl(m[id]?.url);
  const st = `style="--r:${sp.r}"${mk(x, "m:" + id)}`;
  if (slot[2] === "video") return url ? `<video class="lp-ph" ${st} src="${esc(url)}" controls muted loop playsinline autoplay></video>` : `<div class="lp-ph" ${st}>${live ? "" : `▶ Vidéo ${sp.ratio}`}</div>`;
  return url ? `<img class="lp-ph" ${st} src="${esc(url)}" alt="${esc(alt)}">` : `<div class="lp-ph" ${st}>${live ? "" : `${label} ${sp.ratio}`}</div>`;
};
const foot = (x: Ctx) => `<div class="lp-foot"${mk(x, "foot")}>${esc(x.d.foot).replace(/\n/g, "<br>")}</div>`;
const el = (x: Ctx, tag: string, key: string, cls = "") => `<${tag}${cls ? ` class="${cls}"` : ""}${mk(x, key)}>${esc(x.d[key])}</${tag}>`;
const head = (x: Ctx) => el(x, "div", "kicker", "lp-kick") + el(x, "h1", "title") + el(x, "p", "tagline", "lp-tag");
const cta = (x: Ctx) => `<a class="lp-cta" href="${esc(safeHref(x.d.ctaLink))}"${mk(x, "cta")}>${esc(x.d.cta)}</a>`;
// Une ligne vide garde sa place, pour que chaque photo reste avec sa pièce.
const rows = (v: string, max: number) => lines(v).slice(0, max).map(([n = "", p = "", t = ""], i) => ({ n, p, t, i })).filter((r) => r.n || r.p);
const flower = (pos: string, size: number, color: string, turn = 0) =>
  `<svg class="lp-fl" style="${pos};width:${size}px;height:${size}px" viewBox="-50 -50 100 100" aria-hidden="true"><g transform="rotate(${turn})">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0 -6C-26 -18 -24 -48 -7 -46L0 -40L7 -46C24 -48 26 -18 0 -6Z" fill="${color}"/>`).join("")}<circle r="9" fill="#f4c95d"/></g></svg>`;

const R: Record<TemplateKey, (x: Ctx, p: Palette) => string> = {
  mars: (x, p) => {
    const { d } = x, [a, b, c, e] = p.f;
    return `${banner(x)}<section class="lp-sec lp-hero lp-deco">${flower("left:-26px;top:-20px", 104, a, 8)}${flower("left:52px;top:40px", 46, e, 30)}${flower("right:-22px;top:6px", 90, b, 20)}${flower("right:56px;top:86px", 38, c)}
      <div>${el(x, "div", "number", "lp-num")}${head(x)}</div><div class="lp-media">${ph(x, "hero", d.title)}</div></section>
    <section class="lp-sec"><div class="lp-bouquet">${([[30, c], [40, b], [54, a], [40, e], [30, c]] as [number, string][]).map(([n, col], i) => flower("position:static", n, col, i * 17)).join("")}</div>${el(x, "h2", "section1")}
      <div class="lp-rows">${rows(d.items, 3).map(({ n, p: pr, t, i }) => `<div class="lp-row"${mk(x, "items:" + i)}>${ph(x, "i" + (i + 1), n)}<div class="lp-txt"><h3>${esc(n)}</h3><p>${esc(t)}</p>${price(x, pr)}</div></div>`).join("")}</div>${cta(x)}</section>${foot(x)}`;
  },
  noel: (x) => {
    const { d } = x, t1 = Number(d.tier1), t2 = Number(d.tier2);
    const items = rows(d.items, 6).map(({ n, p, i }) => ({ n, p: Number(p) || 0, i, id: "i" + (i + 1) }));
    const tiers: [string, (v: number) => boolean][] = [[`Moins de ${dh(t1)}`, (v) => v < t1], [`De ${dh(t1)} à ${dh(t2)}`, (v) => v >= t1 && v <= t2], [`Plus de ${dh(t2)}`, (v) => v > t2]];
    return `${banner(x)}<section class="lp-sec"><div class="lp-wide">${ph(x, "hero", d.title, "Bannière")}</div><div class="lp-gold" style="margin-top:16px">${head(x)}</div></section>
    ${tiers.map(([label, ok]) => { const l = items.filter((i) => ok(newPrice(x, i.p))); return l.length ? `<section class="lp-sec"><div class="lp-tier"${mk(x, "tiers")}>${label}</div><div class="lp-two">${l.map((i) => `<figure${mk(x, "items:" + i.i)}>${ph(x, i.id, i.n)}<figcaption>${esc(i.n)}</figcaption><div class="lp-gold">${price(x, i.p)}</div></figure>`).join("")}</div></section>` : ""; }).join("")}
    <section class="lp-sec">${d.deadline ? el(x, "b", "deadline", "lp-gold") : ""}${cta(x)}</section>${foot(x)}`;
  },
  mariage: (x) => {
    const { d } = x, items = rows(d.items, 3);
    // Prix barré de la parure = somme des pièces vendues séparément.
    const total = items.reduce((a, i) => a + (Number(i.p) || 0), 0), sale = newPrice(x, Number(d.setPrice));
    return `${banner(x)}<div class="lp-frame"><section class="lp-sec lp-hero"><div class="lp-media">${ph(x, "hero", d.title)}</div><div>${head(x)}</div></section></div>
    <section class="lp-sec lp-set">${el(x, "h2", "section1")}<div class="lp-three">${items.map(({ n, p: pr, i }) => `<figure${mk(x, "items:" + i)}>${ph(x, "p" + (i + 1), n)}<figcaption>${esc(n)}</figcaption>${price(x, pr)}</figure>`).join("")}</div>
      ${sale ? `<div class="lp-price lp-big"${mk(x, "setPrice")}>${total > sale ? `<s>${dh(total)}</s>` : ""}<strong>${dh(sale)}</strong></div>` : ""}<div class="lp-small"${mk(x, "separate")}>La parure complète. ${esc(d.separate)}</div>${cta(x)}</section>
    <section class="lp-sec lp-rings">${el(x, "h2", "section2")}<div class="lp-two">${rows(d.rings, 2).map(({ n, p: pr, i }) => `<figure${mk(x, "rings:" + i)}>${ph(x, "r" + (i + 1), n)}<figcaption>${esc(n)}</figcaption>${price(x, pr)}</figure>`).join("")}</div></section>${foot(x)}`;
  },
  unique: (x) => {
    const { d } = x;
    return `<section class="lp-sec lp-hero"><div class="lp-media">${ph(x, "video", d.title)}</div><div>${head(x)}${cta(x)}</div></section>
    <section class="lp-sec">${el(x, "div", "story", "lp-story")}</section>
    <section class="lp-sec"><div class="lp-two">${ph(x, "i1", d.title, "Détail")}${ph(x, "i2", d.title, "Détail")}</div></section>
    <section class="lp-sec">${el(x, "h2", "section1")}<ol${mk(x, "steps")}>${lines(d.steps).map((s) => `<li>${esc(s.join(" : "))}</li>`).join("")}</ol></section>
    <section class="lp-sec">${el(x, "blockquote", "quote")}${cta(x)}</section>${foot(x)}`;
  },
};

// live = page publique : pas de textes d'attente sur les photos, et une opération n'apparaît
// qu'à partir de sa date de début.
export function renderLanding(k: TemplateKey, content: any, live = false): string {
  const c = withDefaults(k, content), p = palette(k, c.colors);
  const st = `--bg:${p.bg};--ink:${p.ink};--ac:${p.ac};--ac2:${p.ac2};--soft:${p.soft};--soft2:${p.soft2};--btn:${p.btn};--btni:${p.btni};--op:${p.op};--opi:${p.opi}`;
  return `<div class="lp lp-${k}" style="${st}">${R[k]({ k, d: c.fields, m: c.media, live }, p)}</div>`;
}

export const LANDING_CSS = `
.lp,.lp *{box-sizing:border-box;margin:0;padding:0}
.lp{container-type:inline-size;overflow:hidden;text-align:center;background:var(--bg);color:var(--ink);font-size:15px;font-family:var(--font-jost,Jost),system-ui,sans-serif}
.lp h1,.lp h2,.lp h3,.lp figcaption,.lp blockquote,.lp-num,.lp-op b,.lp-price strong{font-family:var(--font-cormorant,'Cormorant Garamond'),Georgia,serif;font-weight:600;line-height:1.15}
.lp-sec{padding:28px 22px;position:relative}
.lp-kick{font-size:11px;letter-spacing:.3em;text-transform:uppercase;font-weight:600;color:var(--ac2)}
.lp h1{font-size:40px;margin:8px 0}.lp h2{font-size:26px;margin-bottom:14px}
.lp-tag{max-width:440px;margin:0 auto!important;line-height:1.55;opacity:.88}
.lp-ph{display:flex;width:100%;aspect-ratio:var(--r,1/1);object-fit:cover;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--soft),#fff);color:#3a3226;font-size:12px;letter-spacing:.15em;text-transform:uppercase}
video.lp-ph{background:#000}
.lp-price{display:flex;justify-content:center;align-items:baseline;gap:4px 10px;flex-wrap:wrap;margin:8px 0!important}
.lp-price s{opacity:.7;font-size:.85em}.lp-price strong{font-size:1.7em}.lp-big{font-size:21px}
.lp-cta{display:block;max-width:360px;margin:16px auto 0!important;padding:15px!important;border-radius:8px;font-weight:600;font-size:13px;letter-spacing:.14em;text-transform:uppercase;text-decoration:none;background:var(--btn);color:var(--btni)}
.lp-cta:hover{filter:brightness(1.08)}
.lp-op{padding:14px 18px!important;background:var(--op);color:var(--opi)}
.lp-op b{display:block;font-size:28px;text-transform:uppercase}.lp-op span{font-size:12px}
.lp-count{display:flex;justify-content:center;gap:8px;margin-top:8px!important}
.lp-count div{min-width:56px;padding:5px 4px;border:1px solid currentColor;border-radius:8px}
.lp-count b{font-size:22px}.lp-count i{display:block;font-style:normal;font-size:9px;letter-spacing:.12em;text-transform:uppercase}
.lp-foot{font-size:12px;padding:18px!important;border-top:1px solid color-mix(in srgb,var(--ink) 20%,transparent);line-height:1.7}
.lp-small{font-size:12px}.lp-gold{color:var(--ac)}
.lp-hero{display:grid;gap:18px;align-items:center}
.lp-media{max-width:420px;width:100%;margin:0 auto!important}.lp-wide{max-width:900px;margin:0 auto}
.lp-two{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:640px;margin:0 auto}
.lp-three{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:560px;margin:0 auto}
.lp figcaption{font-size:17px;padding-top:6px}
@container (min-width:700px){.lp-hero{grid-template-columns:1fr 1fr}.lp h1{font-size:54px}}
.lp-fl{position:absolute;display:block}.lp-deco>div{position:relative;z-index:1}
.lp-bouquet{display:flex;justify-content:center;align-items:center;gap:4px;margin-bottom:8px}
.lp-num{font-size:130px;line-height:1!important;color:var(--ac)}
.lp-row{display:grid;grid-template-columns:3fr 2fr;gap:12px;align-items:center;margin:0 auto 14px!important;max-width:640px}
.lp-row:nth-child(even){grid-template-columns:2fr 3fr}
.lp-txt{border-radius:10px;padding:14px 8px!important;background:var(--soft);height:100%;display:flex;flex-direction:column;justify-content:center}
.lp-row:nth-child(even) .lp-txt{order:-1;background:var(--soft2)}
.lp-row h3{font-size:20px}.lp-row p{font-size:12px;margin-top:4px}.lp-row .lp-ph{border-radius:10px}
.lp-noel{background:radial-gradient(color-mix(in srgb,var(--ac) 33%,transparent) 1px,transparent 1.6px) 0 0/47px 53px,radial-gradient(color-mix(in srgb,var(--ink) 20%,transparent) 1px,transparent 1.5px) 23px 29px/61px 71px,var(--bg)}
.lp-noel .lp-ph{border-radius:8px}.lp-noel .lp-wide .lp-ph{border-radius:12px;border:2px solid var(--ac)}
.lp-tier{display:inline-block;border:1px solid var(--ac);color:var(--ac);border-radius:99px;padding:6px 16px!important;margin-bottom:12px!important;font-weight:600;font-size:13px}
.lp-frame{margin:12px!important;border:1px solid var(--ac);outline:1px solid var(--ac);outline-offset:4px;border-radius:200px 200px 8px 8px}
.lp-frame .lp-ph{border-radius:200px 200px 8px 8px}
.lp-three .lp-ph{border-radius:50%;font-size:10px;letter-spacing:0}.lp-set{background:var(--soft)}
.lp-three .lp-price{font-size:12px}
.lp-rings .lp-ph{border-radius:160px 160px 8px 8px}
.lp-unique .lp-ph{border-radius:8px}
.lp-story{max-width:560px;margin:0 auto;line-height:1.75;text-align:left;white-space:pre-line}
.lp ol{list-style:none;max-width:460px;margin:0 auto;text-align:left;counter-reset:n}
.lp li{counter-increment:n;display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--soft)}
.lp li::before{content:counter(n);width:30px;height:30px;flex:none;border-radius:50%;background:var(--btn);color:var(--btni);display:flex;align-items:center;justify-content:center;font-weight:600}
.lp blockquote{font-size:26px;color:var(--ac);max-width:500px;margin:0 auto}
`;
