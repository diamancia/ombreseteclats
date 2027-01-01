// Éditeur d'article : réglages dans l'ordre de la page, blocs à ajouter entre deux éléments, mise en
// forme du texte et conseils de référencement en direct. Monté dans l'admin par ArticleEditor.tsx.
import { EDITOR_CSS, linkEditor, measure, uploadInfo, type Uploaded } from "../editorBase";
import {
  ARTICLE_CSS, AVATAR, BLOCKS, COVER, LAYOUTS, ORIGIN, SIDE, VIDEOS, cleanRich, contrast, esc, isHex, makeBlock, normalize, renderArticle, seoChecks, ytId,
  type Block, type BlockType, type Colors, type Ctx, type Doc, type Img, type Product,
} from "./core";

const CHOICES: Record<keyof Colors, { label: string; list: string[] }> = {
  page: { label: "Page", list: ["#ffffff", "#faf7f0", "#fdf3f3", "#f6f0fa", "#fff6ef", "#fffaec", "#f3faf6", "#f3f6fd"] },
  edge: { label: "Bords", list: ["#faf7f0", "#5b2a86", "#84509c", "#d2601a", "#f4a300", "#046a38", "#0f3d91", "#f0cf7e"] },
  title: { label: "Titres", list: ["#2a2519", "#5b2a86", "#84509c", "#b84a0e", "#8a5a00", "#046a38", "#0f3d91", "#9c3552"] },
  text: { label: "Texte", list: ["#3a3326", "#000000", "#4a1f2e", "#2e1248", "#5a2206", "#03351d", "#081f4d", "#ffffff"] },
  accent: { label: "Liens et boutons", list: ["#8a6d47", "#5b2a86", "#84509c", "#d2601a", "#f4a300", "#046a38", "#0f3d91", "#9c3552"] },
};
const INK = ["#5b2a86", "#b84a0e", "#046a38", "#0f3d91", "#9c3552", "#8a5a00"];

export type ArticleOptions = { doc: any; ctx: () => Omit<Ctx, "live" | "products">; products: Product[]; upload: (f: File, video: boolean, maxKB: number) => Promise<Uploaded>; onChange: (d: Doc) => void; onBusy?: (b: boolean) => void };

export function mountArticleEditor(root: HTMLElement, o: ArticleOptions) {
  let d = normalize(o.doc), busy = 0, dead = false, range: Range | null = null;
  root.innerHTML = `<style>${EDITOR_CSS}${ARTICLE_CSS}${CSS}</style><div class="oe"><div class="oe-tabs"><button type="button" data-v="form">Remplir</button><button type="button" data-v="view">Aperçu</button><button type="button" data-v="ads">Référencement <span class="ae-score"></span></button>
    <span class="oe-size"><button type="button" data-s="phone">Téléphone</button><button type="button" data-s="desk" class="on">Ordinateur</button></span></div>
    <div class="oe-body"><form class="oe-form"></form><div class="oe-stage"><div class="oe-page"></div></div><div class="oe-ads"></div></div></div>`;
  const $ = (s: string) => root.querySelector(s) as HTMLElement;
  const box = $(".oe"), form = $(".oe-form"), page = $(".oe-page"), seo = $(".oe-ads");
  box.classList.add("desk");
  let link: ReturnType<typeof linkEditor> | null = null;

  const score = () => { const c = seoChecks(d, o.ctx().slug), n = c.filter((x) => x.ok).length; $(".ae-score").textContent = `${n}/${c.length}`; return c; };
  const draw = () => {
    const old = new Map([...page.querySelectorAll("video")].map((v) => [v.src, v]));
    page.innerHTML = renderArticle(d, { ...o.ctx(), live: false, products: o.products });
    // Garde les vidéos déjà chargées pendant la saisie.
    page.querySelectorAll("video").forEach((v) => { const k = old.get(v.src); if (k && k.style.cssText === v.style.cssText) v.replaceWith(k); });
    link?.mark();
  };
  const changed = () => { draw(); score(); o.onChange(d); };

  // Chemins : "sign.bio" dans l'article, ou "id|imgs.0.alt" dans un bloc.
  function ref(path: string): [any, string] {
    const [id, rest] = path.includes("|") ? path.split("|") : ["", path];
    let obj: any = id ? d.blocks.find((b) => b.id === id)! : d;
    const keys = rest.split(".");
    for (const k of keys.slice(0, -1)) obj = obj[k] ??= {};
    return [obj, keys[keys.length - 1]];
  }
  const val = (p: string) => { const [a, k] = ref(p); return a[k] ?? ""; };
  const inp = (label: string, p: string, ph = "") => `<label>${label}<input data-k="${p}" value="${esc(val(p))}" placeholder="${esc(ph)}"></label>`;
  const area = (label: string, p: string, rows = 3, ph = "") => `<label>${label}<textarea rows="${rows}" data-k="${p}" placeholder="${esc(ph)}">${esc(val(p))}</textarea></label>`;
  const tick = (label: string, p: string) => `<label class="ae-tick"><input type="checkbox" data-k="${p}"${val(p) ? " checked" : ""}> ${label}</label>`;
  const rich = (label: string, p: string, ph = "") => `<div class="ae-rl">${label}</div><div class="ae-bar" data-bar>
      <button type="button" data-cmd="bold" title="Gras"><b>G</b></button><button type="button" data-cmd="italic" title="Italique"><i>I</i></button><button type="button" data-cmd="underline" title="Souligné"><u>S</u></button><button type="button" data-cmd="std" title="Remettre en standard">Std</button><button type="button" data-cmd="link" title="Ajouter un lien">Lien</button>
      <span>${INK.map((c) => `<button type="button" class="ae-ink" data-ink="${c}" style="background:${c}" title="Colorer le texte sélectionné" aria-label="Couleur ${c}"></button>`).join("")}<input type="color" data-inkfree value="#5b2a86" title="Autre couleur" aria-label="Autre couleur de texte"></span></div>
      <div class="ae-link" hidden><input placeholder="/catalogue ou https://…" aria-label="Adresse du lien"><button type="button" data-cmd="linkok">OK</button></div>
      <div class="ae-rich" contenteditable="true" role="textbox" aria-multiline="true" aria-label="${esc(label)}" data-rich="${p}" data-ph="${esc(ph)}">${cleanRich(val(p))}</div>`;
  const note = (p: string) => { const i: Img = val(p) || {}; return !i.url ? "" : `<span class="${i.warn?.length ? "ko" : "ok"}">${i.warn?.length ? "⚠ " + esc(i.warn.join(" · ")) : "✓ Fichier chargé"}</span>${i.info ? `<br>${esc(i.info)}` : ""} <button type="button" data-del="${p}">Retirer</button>`; };
  const photo = (label: string, p: string, s: { ratio: string; size: string; r: string; min: number; max: number }, cap = true) =>
    `<div class="ae-ph"><label>${label}<span class="oe-hint">Aspect ratio ${s.ratio} · idéal ${s.size} px · minimum ${s.min} px de large · compressée à ${s.max} Ko max</span><input type="file" accept="image/jpeg,image/png,image/webp" data-m="${p}" data-r="${s.r}" data-w="${s.min}" data-max="${s.max}"></label><div class="oe-check" data-check="${p}">${note(p)}</div>
    <label>Description pour Google<input data-k="${p}.alt" value="${esc(val(p + ".alt"))}" placeholder="ex. Collier de perles blanches sur un écrin"></label>${cap ? `<label>Légende (facultatif)<input data-k="${p}.cap" value="${esc(val(p + ".cap"))}"></label>` : ""}</div>`;

  function colorBox() {
    const c = d.colors, low = contrast(c.text, c.page) < 4.5 || contrast(c.title, c.page) < 3;
    return `<div class="oe-box oe-colors">${(Object.keys(CHOICES) as (keyof Colors)[]).map((k) => {
      const list = CHOICES[k].list, free = !list.includes(c[k].toLowerCase());
      return `<b>${CHOICES[k].label}</b><div class="oe-sws">${list.map((x) => `<button type="button" class="oe-sw${c[k].toLowerCase() === x ? " on" : ""}" data-col="${k}" data-hex="${x}" aria-label="${CHOICES[k].label} ${x}"><i style="background:${x}"></i></button>`).join("")}<label class="oe-sw${free ? " on" : ""}"><input type="color" data-free="${k}" value="${c[k]}" aria-label="Autre couleur : ${CHOICES[k].label}" title="Autre couleur"></label></div>`;
    }).join("")}${low ? `<p class="oe-alert">Le texte se lit mal sur cette couleur de page. Foncez l’un ou éclaircissez l’autre.</p>` : ""}<button type="button" class="oe-reset" data-act="colors">↺ Remettre les couleurs d’origine</button></div>`;
  }
  const adder = (i: number) => `<select class="ae-add" data-add="${i}" aria-label="Ajouter un bloc ici"><option value="">＋ Ajouter ici…</option>${Object.entries(BLOCKS).map(([k, b]) => `<option value="${k}">${b.label}</option>`).join("")}</select>`;
  function blockBody(b: Block): string {
    const p = (k: string) => `${b.id}|${k}`, h = b.hint || "";
    switch (b.t) {
      case "p": return rich("Texte", p("text"), h || "Écrivez ici…");
      case "h2": case "h3": return inp("Titre", p("text"), h);
      case "quote": return rich("Citation", p("text"), h) + inp("De qui ? (facultatif)", p("by"));
      case "list": return area("Une ligne par point", p("text"), 4, h) + tick("Liste numérotée", p("num"));
      case "tip": return inp("Titre", p("title")) + rich("Conseil", p("text"), h);
      case "imgs": return `<label>Disposition<select data-k="${p("layout")}" data-re>${Object.entries(LAYOUTS).map(([k, l]) => `<option value="${k}"${b.layout === k ? " selected" : ""}>${l.label}</option>`).join("")}</select></label>${LAYOUTS[b.layout].slots.map((s, i, a) => photo(a.length > 1 ? `Photo ${i + 1}` : "Photo", p(`imgs.${i}`), s)).join("")}`;
      case "side": return rich("Texte", p("text"), h) + tick("Photo du côté du début de ligne", p("left")) + photo("Photo", p("imgs.0"), SIDE);
      case "ba": return inp("Étiquette de gauche", p("a")) + photo("Photo de gauche (croquis)", p("imgs.0"), SIDE, false) + inp("Étiquette de droite", p("b")) + photo("Photo de droite (bijou)", p("imgs.1"), SIDE, false);
      case "video": {
        const s = VIDEOS[b.fmt] || VIDEOS.wide;
        return `<label>Format<select data-k="${p("fmt")}" data-re>${Object.entries(VIDEOS).map(([k, v]) => `<option value="${k}"${b.fmt === k ? " selected" : ""}>${v.label}</option>`).join("")}</select></label>
          <div class="ae-ph"><label>Déposer une vidéo<span class="oe-hint">Aspect ratio ${s.ratio} · idéal ${s.size} px · minimum ${s.min} px de large · max ${s.max / 1024} Mo · MP4, 15 à 60 s</span><input type="file" accept="video/mp4" data-video="1" data-m="${p("file")}" data-r="${s.r}" data-w="${s.min}" data-max="${s.max}"></label><div class="oe-check" data-check="${p("file")}">${note(p("file"))}</div></div>
          ${inp("Ou un lien YouTube (vidéo longue)", p("yt"), "https://youtu.be/…")}${b.yt && !ytId(b.yt) ? `<p class="oe-alert">Ce lien YouTube n’est pas reconnu.</p>` : ""}${inp("Légende (lue par Google)", p("cap"))}`;
      }
      case "products": return inp("Titre", p("title")) + [0, 1, 2].map((i) => `<label>Bijou ${i + 1}<select data-k="${p(`ids.${i}`)}"><option value="">Aucun</option>${o.products.map((x) => `<option value="${esc(x._id)}"${b.ids[i] === x._id ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>`).join("");
      case "cta": return inp("Texte du bouton", p("text")) + inp("Lien", p("href"), "/catalogue");
      case "faq": return inp("Titre", p("title")) + b.qa.map((_: any, i: number) => inp(`Question ${i + 1}`, p(`qa.${i}.q`)) + area("Réponse", p(`qa.${i}.a`), 2)).join("") + `<button type="button" class="ae-mini" data-act="qa" data-id="${b.id}">＋ Une question de plus</button>`;
    }
  }
  function build() {
    const n = d.blocks.length;
    form.innerHTML = `${colorBox()}<div class="oe-g" data-g="title">${area("Titre de l’article", "title", 2)}</div>
      <div class="oe-g" data-g="cover">${photo("Photo de couverture", "cover", COVER)}</div>
      <div class="oe-g" data-g="lead">${area("Accroche (2 phrases)", "lead", 3)}${tick("Afficher le sommaire automatique", "toc")}</div>${adder(0)}
      ${d.blocks.map((b, i) => `<div class="oe-g ae-b" data-g="b:${b.id}"><div class="ae-h"><b>${BLOCKS[b.t].label}</b><button type="button" data-act="up" data-id="${b.id}" aria-label="Monter"${i ? "" : " disabled"}>↑</button><button type="button" data-act="down" data-id="${b.id}" aria-label="Descendre"${i < n - 1 ? "" : " disabled"}>↓</button><button type="button" data-act="del" data-id="${b.id}" aria-label="Supprimer">✕</button></div>${blockBody(b)}</div>${adder(i + 1)}`).join("")}
      <div class="oe-g" data-g="sign"><b>Signature</b>${inp("Nom", "sign.name")}${inp("Métier ou titre", "sign.role", "ex. Joaillier à Casablanca")}${area("Présentation courte", "sign.bio", 3, "Votre expérience, en une ou deux phrases")}${photo("Portrait (facultatif)", "sign.photo", AVATAR, false)}${tick("Boutons de partage", "share")}${tick("Espace commentaires", "comments")}</div>`;
    link?.mark();
  }
  const reColors = () => { form.querySelector(".oe-colors")!.outerHTML = colorBox(); };

  async function addFile(el: HTMLInputElement) {
    const f = el.files?.[0], p = el.dataset.m!;
    if (!f) return;
    const say = (h: string) => { const s = form.querySelector(`[data-check="${p}"]`); if (s) s.innerHTML = h; };
    const vid = !!el.dataset.video, { w, h } = await measure(f, vid), kb = Math.round(f.size / 1024), [a, b] = el.dataset.r!.split("/").map(Number), warn: string[] = [];
    if (!w) return say(`<span class="ko">⚠ ${vid ? "Vidéo illisible" : "Photo illisible. Si elle vient d’un iPhone (HEIC), enregistrez-la en JPG"}</span>`);
    if (vid && kb > Number(el.dataset.max)) return say(`<span class="ko">⚠ Vidéo trop lourde (max ${Number(el.dataset.max) / 1024} Mo). Publiez-la sur YouTube et collez le lien.</span>`);
    if (Math.abs(w / h - a / b) > 0.04 * (a / b)) warn.push(vid ? `format ${w} × ${h} différent : des bandes noires apparaîtront` : `format ${w} × ${h} différent : les bords seront coupés`);
    if (w < Number(el.dataset.w)) warn.push(`trop petite : ${w} px de large, il faut au moins ${el.dataset.w} px (sinon floue)`);
    say(vid ? "Envoi…" : "Compression et envoi…");
    o.onBusy?.(++busy > 0);
    try {
      const out = await o.upload(f, vid, Number(el.dataset.max)), url = typeof out === "string" ? out : out.url;
      if (dead) return;
      const [obj, k] = ref(p);
      if (!obj) return;
      obj[k] = { alt: "", ...obj[k], url, warn, info: uploadInfo(out, w, h, kb) };
      say(note(p));
      changed();
    } catch (e: any) { say(`<span class="ko">⚠ Envoi impossible : ${esc(e?.message || "erreur")}</span>`); } finally { o.onBusy?.(--busy > 0); }
  }

  // --- Mise en forme du texte sélectionné ---
  const richOf = (el: Element) => { let z = el.closest("[data-bar],.ae-link") as Element | null; while (z && !z.matches(".ae-rich")) z = z.nextElementSibling; return z as HTMLElement | null; };
  document.addEventListener("selectionchange", keep);
  function keep() { const s = getSelection(); if (s?.rangeCount && (s.anchorNode as any)?.parentElement?.closest?.(".ae-rich") && form.contains(s.anchorNode)) range = s.getRangeAt(0).cloneRange(); }
  function apply(r: HTMLElement | null, cmd: string, v?: string) {
    if (!r) return;
    if (!range || !r.contains(range.startContainer)) { range = document.createRange(); range.selectNodeContents(r); }
    r.focus({ preventScroll: true });
    const s = getSelection()!;
    s.removeAllRanges();
    s.addRange(range);
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand(cmd, false, v);
    if (cmd === "removeFormat") document.execCommand("unlink");
    saveRich(r);
  }
  function saveRich(r: HTMLElement) { const [a, k] = ref(r.dataset.rich!); a[k] = cleanRich(r.innerHTML); changed(); }

  function showSeo() {
    const c = score(), s = d.seo, t = s.title || d.title || "Titre de votre article", desc = s.desc || d.lead || "La description apparaîtra ici.", host = (o.ctx().siteUrl || "https://votre-site.ma").replace(/^https?:\/\//, "");
    const list = seo.querySelector(".ae-list"), prev = seo.querySelector(".ae-google");
    const P = `<small>${esc(host)} › blog › ${esc(o.ctx().slug || "…")}</small><b>${esc(t.length > 60 ? t.slice(0, 58) + "…" : t)}</b><span>${esc(desc.length > 160 ? desc.slice(0, 157) + "…" : desc)}</span>`;
    const L = c.map((x) => `<li class="${x.ok ? "ok" : ""}"><b>${x.ok ? "✓" : "○"} ${esc(x.label)}</b>${x.ok ? "" : `<span>${esc(x.help)}</span>${x.go ? `<button type="button" data-go="${x.go}">Corriger</button>` : ""}`}</li>`).join("");
    if (list && prev) { list.innerHTML = L; prev.innerHTML = P; return; }
    seo.innerHTML = `<div class="ae-seo"><h3>Votre article dans Google</h3><div class="ae-google">${P}</div>
      <label>Expression recherchée par vos clients<input data-s="keyword" value="${esc(s.keyword)}" placeholder="ex. collier de perles Maroc"></label>
      <label>Titre pour Google (vide = titre de l’article)<input data-s="title" value="${esc(s.title)}"></label>
      <label>Description pour Google (vide = accroche)<textarea rows="3" data-s="desc">${esc(s.desc)}</textarea></label>
      <h3>À vérifier</h3><ul class="ae-list">${L}</ul><p class="oe-hint">Ces conseils améliorent vos chances ; aucun ne garantit une position dans Google.</p></div>`;
  }
  function view(v: string) {
    box.dataset.view = v;
    root.querySelectorAll("[data-v]").forEach((b) => b.classList.toggle("on", (b as HTMLElement).dataset.v === v));
    if (v === "ads") { seo.innerHTML = ""; showSeo(); }
  }
  link = linkEditor({ form, stage: $(".oe-stage"), page, showForm: () => view("form") });

  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("input", (e) => {
    const el = e.target as HTMLInputElement, s = el.dataset;
    if (s.rich) return saveRich(el);
    if (s.m) { addFile(el); return; }
    if (s.free) { d.colors[s.free as keyof Colors] = el.value; changed(); return; }
    if (s.inkfree !== undefined) { apply(richOf(el), "foreColor", el.value); return; }
    if (s.add !== undefined) {
      if (!el.value) return;
      const b = makeBlock(el.value as BlockType);
      d.blocks.splice(Number(s.add), 0, b);
      build(); changed();
      link!.open("b:" + b.id);
      return;
    }
    if (!s.k) return;
    const [a, k] = ref(s.k);
    a[k] = el.type === "checkbox" ? el.checked : el.value;
    if (s.re !== undefined) build();
    changed();
  });
  form.addEventListener("change", (e) => { const z = (e.target as HTMLElement).dataset; if (z.free) reColors(); if (z.k?.endsWith("|yt")) build(); });
  form.addEventListener("paste", (e) => {
    if (!(e.target as HTMLElement).closest(".ae-rich")) return;
    e.preventDefault();
    document.execCommand("insertText", false, e.clipboardData?.getData("text/plain") || "");
  });
  form.addEventListener("keydown", (e) => {
    const r = (e.target as HTMLElement).closest(".ae-rich");
    if (r && e.key === "Enter") { e.preventDefault(); document.execCommand("insertLineBreak"); }
    if (e.key === "Enter" && (e.target as HTMLElement).closest(".ae-link")) { e.preventDefault(); (e.target as HTMLElement).parentElement!.querySelector("button")!.click(); }
  });
  // Un bouton de la barre ne doit pas faire perdre le texte sélectionné.
  form.addEventListener("mousedown", (e) => { if ((e.target as HTMLElement).closest("[data-bar] button")) e.preventDefault(); });
  form.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest("button") as HTMLButtonElement | null;
    if (!el) return;
    const s = el.dataset;
    if (s.ink) return apply(richOf(el), "foreColor", s.ink);
    if (s.cmd === "link") { const z = el.closest("[data-bar]")!.nextElementSibling as HTMLElement; z.hidden = !z.hidden; if (!z.hidden) z.querySelector("input")!.focus(); return; }
    if (s.cmd === "linkok") { const z = el.parentElement!, v = z.querySelector("input")!.value.trim(); z.hidden = true; if (v) apply(richOf(el), "createLink", v); return; }
    if (s.cmd) return apply(richOf(el), s.cmd === "std" ? "removeFormat" : s.cmd);
    if (s.col && isHex(s.hex)) { d.colors[s.col as keyof Colors] = s.hex; reColors(); return changed(); }
    if (s.del) { const [a, k] = ref(s.del); a[k] = { url: "", alt: "" }; build(); return changed(); }
    const i = d.blocks.findIndex((b) => b.id === s.id);
    if (s.act === "colors") { d.colors = { ...ORIGIN }; reColors(); return changed(); }
    if (s.act === "qa") d.blocks[i].qa.push({ q: "", a: "" });
    else if (s.act === "up") d.blocks.splice(i - 1, 0, ...d.blocks.splice(i, 1));
    else if (s.act === "down") d.blocks.splice(i + 1, 0, ...d.blocks.splice(i, 1));
    else if (s.act === "del") {
      if (s.sure !== "1") { s.sure = "1"; el.textContent = "Supprimer ?"; return; }
      d.blocks.splice(i, 1);
    } else return;
    build(); changed();
    if (s.act !== "del") link!.open("b:" + s.id);
  });
  seo.addEventListener("input", (e) => { const el = e.target as HTMLInputElement; if (el.dataset.s) { (d.seo as any)[el.dataset.s] = el.value; o.onChange(d); showSeo(); } });
  seo.addEventListener("click", (e) => { const g = (e.target as HTMLElement).closest<HTMLElement>("[data-go]"); if (g) { view(form.clientHeight ? "view" : "form"); link!.open(g.dataset.go!); } });
  page.addEventListener("input", (e) => { const el = e.target as HTMLInputElement; if (el.type === "range") el.parentElement!.style.setProperty("--p", el.value + "%"); });
  root.querySelectorAll("[data-v]").forEach((b) => b.addEventListener("click", () => view((b as HTMLElement).dataset.v!)));
  root.querySelectorAll("[data-s=phone],[data-s=desk]").forEach((b) => b.addEventListener("click", () => {
    box.classList.toggle("desk", (b as HTMLElement).dataset.s === "desk");
    root.querySelectorAll(".oe-size button").forEach((x) => x.classList.toggle("on", x === b));
  }));
  build(); draw(); score(); view("view");
  return { get: () => d, refresh() { draw(); score(); if (box.dataset.view === "ads") showSeo(); }, destroy() { dead = true; document.removeEventListener("selectionchange", keep); root.innerHTML = ""; } };
}

const CSS = `
.oe.desk .oe-page{max-width:900px}
.oe-form .ae-tick{flex-direction:row;align-items:center;gap:8px;font-size:13px;font-weight:400;text-transform:none;letter-spacing:0}.oe-form .ae-tick input{width:18px;height:18px}
.ae-b{border-color:#e6ddc8!important;background:#fffdf9}
.ae-h{display:flex;gap:4px;align-items:center}.ae-h b{flex:1;font-size:13px}.ae-h button,.ae-mini,.ae-bar button,.ae-link button,.ae-seo button{min-width:30px;height:30px;border:1px solid #d9cfb8;border-radius:6px;background:#fff;color:#2a2519;cursor:pointer;font:inherit;font-size:13px;padding:0 7px}.ae-h button:disabled{opacity:.3}
.oe-form .ae-add{border:1px dashed #a3835a;color:#046A38;font-size:13px;padding:6px 9px;background:#faf7f0}
.ae-rl{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.06em}
.ae-bar{display:flex;flex-wrap:wrap;gap:4px}.ae-bar span{display:flex;gap:4px;align-items:center}.ae-bar .ae-ink{min-width:22px;width:22px;height:22px;border-radius:50%;padding:0}.oe-form .ae-bar input{width:24px;height:24px;padding:0;border-radius:50%;overflow:hidden;background:conic-gradient(red,#fc0,#0a0,#0bd,#50f,#f0a,red);cursor:pointer}.ae-bar input::-webkit-color-swatch-wrapper{padding:6px}.ae-bar input::-webkit-color-swatch{border:1px solid #fff;border-radius:50%}
.ae-link{display:flex;gap:4px}
.ae-rich{min-height:92px;max-height:300px;overflow:auto;border:1px solid #d9cfb8;border-radius:6px;padding:8px 10px;background:#fff;font-size:15px;line-height:1.55;color:#2a2519}.ae-rich:focus{outline:2px solid #046A38}.ae-rich:empty::before{content:attr(data-ph);color:#6b6350}.ae-rich a{color:#0f3d91;text-decoration:underline}.ae-rich strong,.ae-rich b{font-weight:700}.ae-rich em,.ae-rich i{font-style:italic}.ae-rich u{text-decoration:underline}
.ae-ph{display:flex;flex-direction:column;gap:8px;border-inline-start:3px solid #e6ddc8;padding-inline-start:9px}
.ae-seo{max-width:640px;margin:0 auto;background:#fff;border-radius:8px;padding:20px;display:flex;flex-direction:column;gap:14px;color:#2a2519}.ae-seo h3{margin:0;font-size:18px;font-weight:600}
.ae-seo label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600}.ae-seo input,.ae-seo textarea{font:inherit;font-weight:400;font-size:15px;border:1px solid #d9cfb8;border-radius:6px;padding:8px 10px;color:#2a2519;background:#fff}
.ae-google{border:1px solid #e6ddc8;border-radius:8px;padding:14px;font-family:Arial,sans-serif;display:flex;flex-direction:column;gap:3px;overflow-wrap:anywhere}.ae-google small{color:#4d5156}.ae-google b{color:#1a0dab;font-weight:400;font-size:20px;line-height:1.3}.ae-google span{color:#4d5156;font-size:14px;line-height:1.5}
.ae-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}.ae-list li{display:flex;flex-wrap:wrap;gap:2px 10px;align-items:center;border:1px solid #f0cf7e;background:#fffaec;border-radius:6px;padding:8px 10px;font-size:14px}.ae-list li.ok{border-color:#cfe6da;background:#f3faf6}.ae-list li b{font-weight:600;flex-basis:100%}.ae-list li.ok b{color:#046A38}.ae-list li span{flex:1}
`;
