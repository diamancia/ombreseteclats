// Éditeur de landing page : formulaire à gauche, page en taille réelle à droite, mise à jour à
// chaque frappe. Écrit sans framework pour rester le même partout ; l'admin le monte dans un <div>.
import {
  BUTTONS, HUES, LANDING_CSS, OPS, ORIGIN, ORDER, SPEC, TEMPLATES, countHtml, defaultContent, esc, isSoldes, opIssue, palette, renderLanding, rowCells, rowSlot, withDefaults,
  type LandingContent, type SlotType, type TemplateKey,
} from "./core";
import { AD_FORMATS, drawAd } from "./ads";
import { EDITOR_CSS, linkEditor, measure, uploadInfo, type Uploaded } from "../editorBase";

const LABELS: Record<string, string> = {
  number: "Grand chiffre", kicker: "Sur-titre", title: "Titre", tagline: "Accroche", section1: "Titre de section", section2: "2e titre de section",
  tier1: "Palier 1 (DH)", tier2: "Palier 2 (DH)",
  deadline: "Date limite de commande (vide = rien)", setPrice: "Prix de la parure (DH)", separate: "Mention vente séparée", story: "Histoire", steps: "Étapes (une par ligne)",
  quote: "Phrase mise en avant", cta: "Texte du bouton", ctaLink: "Lien du bouton", foot: "Bas de page",
};
const AREAS = ["tagline", "story", "steps", "quote", "foot"];
const NUMS = ["tier1", "tier2", "setPrice"];

export type EditorOptions = {
  template: TemplateKey;
  content?: any;
  brand: string;
  // Reçoit le fichier choisi et rend l'adresse à afficher (envoi réel dans l'admin).
  upload: (file: File, type: SlotType) => Promise<Uploaded>;
  onChange: (c: LandingContent) => void;
  onBusy?: (busy: boolean) => void;
};

export function mountLandingEditor(root: HTMLElement, o: EditorOptions) {
  const k = o.template, t = TEMPLATES[k];
  let c = withDefaults(k, o.content), busy = 0, dead = false;
  root.innerHTML = `<style>${LANDING_CSS}${EDITOR_CSS}</style><div class="oe"><div class="oe-tabs">
    <button type="button" data-v="form">Remplir</button><button type="button" data-v="view">Aperçu</button><button type="button" data-v="ads">Visuels pub</button>
    <span class="oe-size"><button type="button" data-s="phone" class="on">Téléphone</button><button type="button" data-s="desk">Ordinateur</button></span></div>
    <div class="oe-body"><form class="oe-form"></form><div class="oe-stage"><div class="oe-page"></div></div><div class="oe-ads"></div></div></div>`;
  const $ = (s: string) => root.querySelector(s) as HTMLElement;
  const box = $(".oe"), form = $(".oe-form"), page = $(".oe-page"), ads = $(".oe-ads");
  const input = (key: string, type = "text") => `<input type="${type}" data-k="${key}" value="${esc(c.fields[key])}">`;
  const opt = (v: string, l: string, sel: string) => `<option value="${v}"${sel === v ? " selected" : ""}>${l}</option>`;

  let link: ReturnType<typeof linkEditor> | null = null;
  const draw = () => {
    const old = page.querySelector("video");
    page.innerHTML = renderLanding(k, c);
    // Garde la vidéo en cours de lecture pendant la saisie.
    const now = page.querySelector("video");
    if (old && now && old.src === now.src) now.replaceWith(old);
    link?.mark();
  };
  const changed = () => { draw(); o.onChange(c); };

  function opBox() {
    const d = c.fields;
    let h = `<label>Opération promotionnelle<select data-k="op">${Object.entries(OPS).map(([v, l]) => opt(v, l, d.op)).join("")}</select></label>`;
    if (d.op !== "aucune") {
      h += `<label>Type de remise<select data-k="kind">${opt("pct", "En %", d.kind)}${opt("dh", "En DH", d.kind)}</select></label>
        <label>Valeur de la remise${input("value", "number")}</label><label>Date de début${input("start", "date")}</label><label>Date de fin${input("end", "date")}</label>
        <label>Produits concernés${input("scope")}</label>${d.op === "flash" ? `<label>Quantité limitée${input("qty", "number")}</label>` : ""}
        ${isSoldes(d) ? `<p class="oe-hint">Loi 31-08 : le prix saisi (barré) ne doit pas dépasser le prix le plus bas pratiqué dans les 30 jours avant le début des soldes.</p>` : ""}
        <p class="oe-hint">La remise affichée ici ne change pas le prix au panier : appliquez-la aussi aux produits, dans Promotions.</p>`;
    }
    return `<div class="oe-box" data-g="op">${h}<p class="oe-alert" hidden></p></div>`;
  }
  function opCheck() {
    const a = form.querySelector(".oe-alert") as HTMLElement | null, m = opIssue(c.fields);
    if (a) { a.hidden = !m; a.textContent = m ? m + " La remise n’est pas affichée." : ""; }
  }
  function colorBox() {
    const x = c.colors, hue = HUES[x.page], custom = x.page.startsWith("#"), btnAuto = palette(k, { ...x, btn: "auto" }).btn;
    const sw = (attr: string, v: string, label: string, bg: string, on: boolean) =>
      `<button type="button" class="oe-sw${on ? " on" : ""}" aria-pressed="${on}" data-${attr}="${v}" aria-label="${label}" title="${label}"><i style="background:${bg}"></i></button>`;
    const pageName = custom ? "Autre" : hue?.label || "Origine", btnName = x.btn === "auto" ? (hue ? "Assortie ★" : "Origine") : BUTTONS.find((b) => b.hex === x.btn)?.label || "Autre";
    return `<div class="oe-box oe-colors"><b>Couleur de la page <em>${pageName}</em></b><div class="oe-sws">${sw("page", "origine", "Origine", palette(k).bg, x.page === "origine")}${Object.entries(HUES).map(([key, h]) => sw("page", key, h.label, h.show || h.c, x.page === key)).join("")}
      <label class="oe-sw${custom ? " on" : ""}"><input type="color" data-pick="page" value="${custom ? x.page : "#5b2a86"}" aria-label="Autre couleur de page" title="Autre couleur"></label></div>
      ${x.page !== "origine" ? `<div class="oe-seg"><button type="button" data-tone="clair" class="${x.tone === "clair" ? "on" : ""}">Fond clair</button><button type="button" data-tone="profond" class="${x.tone === "profond" ? "on" : ""}">Fond coloré</button></div>` : ""}
      <b>Couleur des boutons <em>${btnName}</em></b><div class="oe-sws">${sw("btn", "auto", hue ? "Assortie ★" : "Origine", btnAuto, x.btn === "auto")}${BUTTONS.map((b) => sw("btn", b.hex, b.label, b.hex, x.btn === b.hex)).join("")}
      <label class="oe-sw${x.btn !== "auto" && !BUTTONS.some((b) => b.hex === x.btn) ? " on" : ""}"><input type="color" data-pick="btn" value="${x.btn === "auto" ? btnAuto.toLowerCase() : x.btn}" aria-label="Autre couleur de bouton" title="Autre couleur"></label></div>
      <button type="button" class="oe-reset" data-reset="colors">↺ Remettre les couleurs d’origine</button></div>`;
  }
  const check = (id: string) => {
    const m = c.media[id];
    if (!m) return "";
    const bad = m.warn?.length;
    return `<span class="${bad ? "ko" : "ok"}">${bad ? "⚠ " + esc(m.warn!.join(" · ")) : "✓ Fichier chargé"}</span>${m.info ? `<br>${esc(m.info)}` : ""} <button type="button" data-del="${id}">Retirer</button>`;
  };
  const fileField = (id: string, label?: string) => {
    const [, name, type] = t.slots.find((x) => x[0] === id)!, s = SPEC[type];
    return `<label>${label || name}<span class="oe-hint">Aspect ratio ${s.ratio} · idéal ${s.size} px · minimum ${s.min} px de large · ${type === "video" ? `max ${s.max / 1024} Mo` : `compressée à ${s.max} Ko max`}</span><input type="file" accept="${type === "video" ? "video/mp4" : "image/jpeg,image/png,image/webp"}" data-m="${id}"></label><div class="oe-check" data-check="${id}">${check(id)}</div>`;
  };
  const field = (f: string) => `<label>${LABELS[f]}${AREAS.includes(f) ? `<textarea rows="3" data-k="${f}">${esc(c.fields[f])}</textarea>` : input(f, NUMS.includes(f) ? "number" : "text")}</label>`;
  function group(key: string) {
    const [f, i] = key.split(":");
    let h = "";
    if (f === "m") h = fileField(i);
    else if (key === "tiers") h = field("tier1") + field("tier2");
    else if (key === "cta") h = field("cta") + field("ctaLink");
    else if (i !== undefined) {
      const cell = rowCells(c.fields[f], Number(i)), col = (n: number, l: string, type = "text") => `<label>${l}<input type="${type}" data-row="${key}" data-col="${n}" value="${esc(cell[n] || "")}"></label>`;
      h = `<b>${f === "rings" ? "Bague" : "Pièce"} ${Number(i) + 1}</b><div class="oe-two">${col(0, "Nom")}${col(1, "Prix (DH)", "number")}</div>${k === "mars" ? col(2, "Petit texte") : ""}${fileField(rowSlot(k, key), "Photo")}`;
    } else h = field(f);
    return `<div class="oe-g" data-g="${key}">${h}</div>`;
  }
  function build() {
    // Fin d'année : les cadeaux sont rangés par prix dans la page, donc aussi à gauche.
    const pr = (key: string) => Number(rowCells(c.fields.items, Number(key.split(":")[1]))[1]) || Infinity;
    const keys = [...ORDER[k]], first = keys.indexOf("items:0");
    if (k === "noel") keys.splice(first, 6, ...keys.slice(first, first + 6).sort((a, b) => pr(a) - pr(b) || 0));
    form.innerHTML = `${colorBox()}${t.ops ? opBox() : ""}${keys.map(group).join("")}
      <button type="button" class="oe-reset" data-reset="all">↺ Tout réinitialiser (textes, couleurs, photos)</button>`;
    opCheck();
  }
  function setRow(key: string, col: number, v: string) {
    const [f, i] = key.split(":"), n = ORDER[k].filter((x) => x.startsWith(f + ":")).length;
    const all = Array.from({ length: n }, (_, r) => { const x = rowCells(c.fields[f], r); return [x[0] || "", x[1] || "", x[2] || ""]; });
    all[Number(i)][col] = v.replace(/[:\n]/g, " ");
    c.fields[f] = all.map((x) => x.join(" : ")).join("\n");
  }

  link = linkEditor({ form, stage: $(".oe-stage"), page, showForm: () => view("form") });
  const rebuildColors = () => { const old = form.querySelector(".oe-colors")!; old.outerHTML = colorBox(); };

  async function addFile(id: string, file?: File) {
    if (!file) return;
    const type = t.slots.find((s) => s[0] === id)![2], sp = SPEC[type], slot = form.querySelector(`[data-check="${id}"]`);
    const { w, h } = await measure(file, type === "video"), kb = Math.round(file.size / 1024), [a, b] = sp.r.split("/").map(Number), warn: string[] = [];
    if (!w) { if (slot) slot.innerHTML = `<span class="ko">⚠ ${type === "video" ? "Vidéo illisible" : "Photo illisible. Si elle vient d’un iPhone (HEIC), enregistrez-la en JPG"}</span>`; return; }
    if (type === "video" && kb > sp.max) { if (slot) slot.innerHTML = `<span class="ko">⚠ Vidéo trop lourde (max ${sp.max / 1024} Mo)</span>`; return; }
    if (Math.abs(w / h - a / b) > 0.03) warn.push(`format ${w} × ${h} différent de ${sp.ratio} : les bords seront coupés`);
    if (w < sp.min) warn.push(`trop petite : ${w} px de large, il faut au moins ${sp.min} px (sinon floue)`);
    if (slot) slot.innerHTML = type === "video" ? "Envoi…" : "Compression et envoi…";
    o.onBusy?.(++busy > 0);
    try {
      const out = await o.upload(file, type), url = typeof out === "string" ? out : out.url;
      c.media[id] = { url, warn, info: uploadInfo(out, w, h, kb) };
      if (!dead) { const s = form.querySelector(`[data-check="${id}"]`); if (s) s.innerHTML = check(id); changed(); }
    } catch (e: any) {
      const s = form.querySelector(`[data-check="${id}"]`);
      if (s) s.innerHTML = `<span class="ko">⚠ Envoi impossible : ${esc(e?.message || "erreur")}</span>`;
    } finally { o.onBusy?.(--busy > 0); }
  }

  async function showAds() {
    ads.innerHTML = `<p class="oe-hint">Visuels créés avec votre première photo, vos textes et vos couleurs. En 9:16, le texte évite les zones cachées par l’interface des applications. Les vidéos ne sont pas converties.</p><div class="oe-grid"></div>`;
    const grid = ads.querySelector(".oe-grid")!;
    for (const f of AD_FORMATS) {
      const cv = await drawAd(k, c, f, o.brand);
      if (dead) return;
      const fig = document.createElement("figure"), img = new Image(), cap = document.createElement("figcaption");
      cap.innerHTML = `<b>${f.ratio}</b> · ${f.w} × ${f.h}<br>${f.label}<br>`;
      try {
        const blob: Blob = await new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error())), "image/jpeg", 0.92));
        const a = document.createElement("a");
        img.src = a.href = URL.createObjectURL(blob);
        img.alt = f.label;
        a.download = `${k}-${f.key}.jpg`;
        a.textContent = "Télécharger";
        cap.append(a);
        fig.append(img, cap);
      } catch { fig.append(cv, cap); cap.append("Téléchargement impossible : photo protégée par son hébergeur."); }
      grid.append(fig);
    }
  }
  function view(v: string) {
    box.dataset.view = v;
    root.querySelectorAll("[data-v]").forEach((b) => b.classList.toggle("on", (b as HTMLElement).dataset.v === v));
    if (v === "ads") showAds();
  }

  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("input", (e) => {
    const el = e.target as HTMLInputElement, { k: key, m, pick, row } = el.dataset;
    if (m) { addFile(m, el.files?.[0]); return; }
    if (pick) { c.colors = { ...c.colors, [pick]: el.value }; changed(); return; }
    if (row) { setRow(row, Number(el.dataset.col), el.value); changed(); return; }
    if (!key) return;
    c.fields[key] = el.value;
    if (key === "op") build(); else opCheck();
    changed();
  });
  form.addEventListener("change", (e) => { if ((e.target as HTMLElement).dataset.pick) rebuildColors(); });
  form.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest("button") as HTMLButtonElement | null;
    if (!el) return;
    const d = el.dataset;
    if (d.page) c.colors = { ...c.colors, page: d.page };
    else if (d.tone) c.colors = { ...c.colors, tone: d.tone as any };
    else if (d.btn) c.colors = { ...c.colors, btn: d.btn };
    else if (d.reset === "colors") c.colors = { ...ORIGIN };
    else if (d.del) { delete c.media[d.del]; build(); changed(); return; }
    else if (d.reset === "all") {
      if (el.dataset.sure !== "1") { el.dataset.sure = "1"; el.textContent = "Confirmer : tout effacer ?"; return; }
      c = defaultContent(k); build(); changed(); return;
    } else return;
    rebuildColors();
    changed();
  });
  root.querySelectorAll("[data-v]").forEach((b) => b.addEventListener("click", () => view((b as HTMLElement).dataset.v!)));
  root.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => {
    box.classList.toggle("desk", (b as HTMLElement).dataset.s === "desk");
    root.querySelectorAll("[data-s]").forEach((x) => x.classList.toggle("on", x === b));
  }));
  const timer = setInterval(() => page.querySelectorAll<HTMLElement>(".lp-count").forEach((x) => { x.innerHTML = countHtml(x.dataset.end!); }), 1000);
  build();
  draw();
  view("view");
  return { get: () => c, destroy() { dead = true; clearInterval(timer); root.innerHTML = ""; } };
}
