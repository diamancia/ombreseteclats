// Éditeur de landing page : formulaire à gauche, page en taille réelle à droite, mise à jour à
// chaque frappe. Écrit sans framework pour rester le même partout ; l'admin le monte dans un <div>.
import {
  BUTTONS, HUES, LANDING_CSS, OPS, ORIGIN, ORDER, SPEC, TEMPLATES, countHtml, defaultContent, esc, isSoldes, opIssue, palette, renderLanding, rowCells, rowSlot, withDefaults,
  type LandingContent, type SlotType, type TemplateKey,
} from "./core";
import { AD_FORMATS, drawAd } from "./ads";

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
  upload: (file: File, type: SlotType) => Promise<string>;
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

  let current = "";
  const mark = () => {
    root.querySelectorAll(".oe-cur").forEach((x) => x.classList.remove("oe-cur"));
    if (!current) return;
    page.querySelector(`[data-f="${current}"]`)?.classList.add("oe-cur");
    form.querySelector(`[data-g="${current}"]`)?.classList.add("oe-cur");
  };
  const draw = () => {
    const old = page.querySelector("video");
    page.innerHTML = renderLanding(k, c);
    // Garde la vidéo en cours de lecture pendant la saisie.
    const now = page.querySelector("video");
    if (old && now && old.src === now.src) now.replaceWith(old);
    mark();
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
    return `<label>${label || name}<span class="oe-hint">Aspect ratio ${s.ratio} · ${s.size} px · max ${s.max >= 1024 ? s.max / 1024 + " Mo" : s.max + " Ko"}</span><input type="file" accept="${type === "video" ? "video/mp4" : "image/jpeg,image/png,image/webp"}" data-m="${id}"></label><div class="oe-check" data-check="${id}">${check(id)}</div>`;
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

  // --- Défilement lié : la page et les réglages avancent ensemble, dans les deux sens. ---
  const stage = $(".oe-stage");
  let lead: HTMLElement = stage;
  const sideBySide = () => form.clientHeight > 0 && stage.clientHeight > 0 && form.scrollHeight > form.clientHeight;
  const top = (el: Element, sc: HTMLElement) => el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
  // Couples [hauteur dans la page, hauteur dans les réglages], toujours croissants.
  function pairs() {
    const out: [number, number][] = [[0, 0]], seen = new Set<string>();
    page.querySelectorAll<HTMLElement>("[data-f]").forEach((el) => {
      const key = el.dataset.f!, g = form.querySelector(`[data-g="${key}"]`);
      if (!g || seen.has(key)) return;
      seen.add(key);
      const a = top(el, stage), b = top(g, form), last = out[out.length - 1];
      if (a > last[0] && b > last[1]) out.push([a, b]);
    });
    out.push([stage.scrollHeight, form.scrollHeight]);
    return out;
  }
  function follow(from: HTMLElement) {
    if (lead !== from || !sideBySide()) return;
    const other = from === stage ? form : stage, x = from === stage ? 0 : 1, y = 1 - x;
    // Ligne de lecture : en haut au début, vers le tiers de l'écran ensuite, en bas à la fin.
    const h = from.clientHeight, max = from.scrollHeight - h, s = from.scrollTop;
    const ref = max - s < h * 0.65 ? h - (max - s) : Math.min(s, h * 0.35);
    const pos = s + ref, p = pairs();
    let i = 1;
    while (i < p.length - 1 && p[i][x] < pos) i++;
    const [a, b] = [p[i - 1], p[i]], r = Math.min(1, Math.max(0, (pos - a[x]) / (b[x] - a[x] || 1)));
    other.scrollTop = a[y] + (b[y] - a[y]) * r - (ref / h) * other.clientHeight;
  }
  for (const el of [stage, form]) {
    for (const ev of ["pointerenter", "pointerdown", "wheel", "touchstart", "focusin"]) el.addEventListener(ev, () => { lead = el; }, { passive: true });
    el.addEventListener("scroll", () => follow(el), { passive: true });
  }
  // Réglage choisi à gauche : la page se place en face.
  form.addEventListener("focusin", (e) => {
    const g = (e.target as HTMLElement).closest<HTMLElement>("[data-g]");
    if (!g || g.dataset.g === current) return;
    current = g.dataset.g!;
    mark();
    const el = page.querySelector(`[data-f="${current}"]`);
    if (el && sideBySide()) stage.scrollTo({ top: top(el, stage) - (g.getBoundingClientRect().top - form.getBoundingClientRect().top), behavior: "smooth" });
  });
  // Élément touché dans la page : son réglage s'ouvre à gauche.
  page.addEventListener("click", (e) => {
    const el = e.target as HTMLElement;
    if (el.closest("a")) e.preventDefault();
    let hit = el.closest<HTMLElement>("[data-f]"), g: HTMLElement | null = null;
    while (hit && !(g = form.querySelector<HTMLElement>(`[data-g="${hit.dataset.f}"]`))) hit = hit.parentElement!.closest<HTMLElement>("[data-f]");
    if (!g || !hit) return;
    current = hit.dataset.f!;
    mark();
    if (!form.clientHeight) { view("form"); g.scrollIntoView({ block: "center" }); }
    else form.scrollTo({ top: top(g, form) - Math.max(10, hit.getBoundingClientRect().top - stage.getBoundingClientRect().top), behavior: "smooth" });
    g.querySelector<HTMLElement>("input:not([type=file]),textarea,select")?.focus({ preventScroll: true });
  });
  const rebuildColors = () => { const old = form.querySelector(".oe-colors")!; old.outerHTML = colorBox(); };

  function measure(file: File, type: SlotType): Promise<{ w: number; h: number }> {
    return new Promise((res) => {
      const url = URL.createObjectURL(file), done = (w: number, h: number) => { URL.revokeObjectURL(url); res({ w, h }); };
      if (type === "video") {
        const v = document.createElement("video");
        v.onloadedmetadata = () => done(v.videoWidth, v.videoHeight);
        v.onerror = () => done(0, 0);
        v.src = url;
      } else {
        const i = new Image();
        i.onload = () => done(i.naturalWidth, i.naturalHeight);
        i.onerror = () => done(0, 0);
        i.src = url;
      }
    });
  }
  async function addFile(id: string, file?: File) {
    if (!file) return;
    const type = t.slots.find((s) => s[0] === id)![2], sp = SPEC[type], slot = form.querySelector(`[data-check="${id}"]`);
    const { w, h } = await measure(file, type), kb = Math.round(file.size / 1024), [a, b] = sp.r.split("/").map(Number), warn: string[] = [];
    if (!w) { if (slot) slot.innerHTML = `<span class="ko">⚠ Fichier illisible</span>`; return; }
    if (type === "video" && kb > sp.max) { if (slot) slot.innerHTML = `<span class="ko">⚠ Vidéo trop lourde (max ${sp.max / 1024} Mo)</span>`; return; }
    if (Math.abs(w / h - a / b) > 0.03) warn.push(`format différent de ${sp.ratio}, le fichier sera recadré`);
    if (w < Number(sp.size.split(" ")[0])) warn.push("dimensions trop petites");
    if (kb > sp.max) warn.push("fichier lourd");
    if (slot) slot.innerHTML = "Envoi…";
    o.onBusy?.(++busy > 0);
    try {
      const url = await o.upload(file, type);
      c.media[id] = { url, warn, info: `${w} × ${h} px · ${kb >= 1024 ? (kb / 1024).toFixed(1) + " Mo" : kb + " Ko"}` };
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

const EDITOR_CSS = `
.oe{color:#2a2519;font-family:var(--font-jost,Jost),system-ui,sans-serif;height:100%;display:flex;flex-direction:column}
.oe *{box-sizing:border-box}.oe [hidden]{display:none!important}
.oe-tabs{display:flex;gap:6px;flex-wrap:wrap;padding:8px 12px;background:#fff;border-bottom:1px solid #e6ddc8}
.oe-size{margin-left:auto;display:flex;gap:6px}
.oe-tabs button,.oe-seg button{height:34px;padding:0 12px;border:1px solid #a3835a;border-radius:8px;background:#fff;color:#2a2519;font:inherit;font-size:13px;cursor:pointer}
.oe button.on{background:#046A38;border-color:#046A38;color:#fff}
.oe-body{flex:1;min-height:0;display:grid;grid-template-columns:330px minmax(0,1fr)}
.oe-form{overflow:hidden auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#fff;border-right:1px solid #e6ddc8}
.oe-form label{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;display:flex;flex-direction:column;gap:4px}
.oe-form input,.oe-form textarea,.oe-form select{font:inherit;font-size:14px;font-weight:400;text-transform:none;letter-spacing:0;border:1px solid #d9cfb8;border-radius:6px;padding:7px 9px;width:100%;background:#fff;color:#2a2519}
.oe-hint{font-size:12px;font-weight:400;text-transform:none;letter-spacing:0;color:#6b6350;line-height:1.45;margin:0}
.oe-check{font-size:12px;margin-top:-6px;color:#6b6350}.oe-check .ok{color:#046A38;font-weight:600}.oe-check .ko{color:#b3261e;font-weight:600}
.oe-check button{border:0;background:none;color:#b3261e;text-decoration:underline;font-size:12px;cursor:pointer}
.oe-box{border:1px solid #d9cfb8;border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:7px;background:#faf7f0}
.oe-box>b{font-size:13px;font-weight:600}
.oe-g{display:flex;flex-direction:column;gap:8px;padding:8px;border:1px solid transparent;border-radius:8px}
.oe-g>b{font-size:13px;font-weight:600}.oe-two{display:grid;grid-template-columns:3fr 2fr;gap:8px}
.oe-form .oe-cur{border-color:#046A38;background:#E3F0E9}
.oe-page [data-f]{cursor:pointer}.oe-page [data-f]:hover{outline:2px dashed #046A38;outline-offset:2px}.oe-page .oe-cur{outline:3px solid #046A38;outline-offset:2px}
.oe-form,.oe-stage{overscroll-behavior:contain}
.oe-alert{background:#fdecea;color:#8c1d18;border-radius:8px;padding:10px;font-size:13px;line-height:1.5;margin:0}
.oe-box>b em{font-style:normal;font-weight:400;color:#046A38;float:right}
.oe-sws{display:flex;gap:0;justify-content:space-between}
.oe-form .oe-sw{display:flex;flex-direction:column;align-items:center;gap:4px;border:2px solid transparent;border-radius:50%;background:none;padding:1px;font-size:11px;font-weight:400;text-transform:none;letter-spacing:0;line-height:1.15;cursor:pointer;color:#2a2519;text-align:center}
.oe-form .oe-sw.on{border:2px solid #046A38;background:#E3F0E9;color:#2a2519;font-weight:600}
.oe-sw i{width:22px;height:22px;border-radius:50%;border:1px solid #0003}
.oe-form .oe-sw input{width:22px;height:22px;padding:0;border:0;border-radius:50%;overflow:hidden;background:conic-gradient(red,#fc0,#0a0,#0bd,#50f,#f0a,red);cursor:pointer}.oe-sw input::-webkit-color-swatch-wrapper{padding:6px}.oe-sw input::-webkit-color-swatch{border:1px solid #fff;border-radius:50%}
.oe-seg{display:flex;gap:6px}.oe-seg button{flex:1}
.oe-colors .oe-reset{padding:5px}.oe-colors .oe-seg button{height:28px;border:1px solid #a3835a;border-radius:8px;background:#fff;color:#2a2519;font-size:13px}.oe-colors .oe-seg button.on{background:#046A38;color:#fff}
.oe-reset{border:1px solid #a3835a;border-radius:8px;background:#fff;color:#2a2519;font-size:13px;padding:9px;cursor:pointer}
.oe-stage{overflow:auto;background:#e9e5da;padding:18px 10px}
.oe-page{max-width:390px;margin:0 auto;box-shadow:0 6px 30px #0002}.oe.desk .oe-page{max-width:1000px}
.oe-ads{display:none;overflow:auto;background:#e9e5da;padding:18px}
.oe[data-view=ads] .oe-ads{display:block}.oe[data-view=ads] .oe-stage{display:none}
.oe-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:18px;align-items:start;margin-top:14px}
.oe-grid figure{margin:0}.oe-grid img,.oe-grid canvas{width:100%;height:auto;display:block;box-shadow:0 4px 18px #0003}
.oe-grid figcaption{font-size:12px;line-height:1.5;padding-top:6px;color:#2a2519}.oe-grid a{color:#046A38;font-weight:600;text-decoration:underline}
@media(min-width:861px){.oe-tabs [data-v=form]{display:none}}
@media(max-width:860px){.oe-size{display:none}.oe-body{display:block;overflow:auto}.oe-form{border:0}.oe-stage{padding:0}.oe[data-view=form] .oe-stage,.oe:not([data-view=form]) .oe-form{display:none}}
`;
