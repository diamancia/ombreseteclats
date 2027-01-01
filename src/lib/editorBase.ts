// Socle commun aux éditeurs de l'admin (landing pages et articles) : réglages à gauche, page à
// droite, reliés par les attributs data-g (réglage) et data-f (élément de la page).

export function measure(file: File, video = false): Promise<{ w: number; h: number }> {
  return new Promise((res) => {
    const url = URL.createObjectURL(file), done = (w: number, h: number) => { URL.revokeObjectURL(url); res({ w, h }); };
    if (video) {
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

// Ce que rend l'envoi d'une photo : son adresse et, si elle a été compressée, le résultat.
export type Uploaded = string | { url: string; w: number; h: number; kb: number };
const size = (kb: number) => (kb >= 1024 ? (kb / 1024).toFixed(1).replace(".", ",") + " Mo" : kb + " Ko");
export const uploadInfo = (out: Uploaded, w: number, h: number, kb: number) =>
  typeof out === "string" || !out.w ? `${w} × ${h} px · ${size(kb)}` : `Compressée : ${size(kb)} → ${size(out.kb)} · ${out.w} × ${out.h} px`;

export function linkEditor({ form, stage, page, showForm }: { form: HTMLElement; stage: HTMLElement; page: HTMLElement; showForm: () => void }) {
  let current = "", lead: HTMLElement = stage;
  const mark = () => {
    for (const r of [form, page]) r.querySelectorAll(".oe-cur").forEach((x) => x.classList.remove("oe-cur"));
    if (!current) return;
    page.querySelector(`[data-f="${current}"]`)?.classList.add("oe-cur");
    form.querySelector(`[data-g="${current}"]`)?.classList.add("oe-cur");
  };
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
  function select(key: string, g: HTMLElement) {
    current = key;
    mark();
    const el = page.querySelector(`[data-f="${key}"]`);
    if (el && sideBySide()) stage.scrollTo({ top: top(el, stage) - (g.getBoundingClientRect().top - form.getBoundingClientRect().top), behavior: "smooth" });
  }
  form.addEventListener("focusin", (e) => {
    const g = (e.target as HTMLElement).closest<HTMLElement>("[data-g]");
    if (g && g.dataset.g !== current) select(g.dataset.g!, g);
  });
  // Élément touché dans la page : son réglage s'ouvre à gauche.
  page.addEventListener("click", (e) => {
    const el = e.target as HTMLElement;
    if (el.closest("a,summary")) e.preventDefault();
    let hit = el.closest<HTMLElement>("[data-f]"), g: HTMLElement | null = null;
    while (hit && !(g = form.querySelector<HTMLElement>(`[data-g="${hit.dataset.f}"]`))) hit = hit.parentElement!.closest<HTMLElement>("[data-f]");
    if (!g || !hit) return;
    current = hit.dataset.f!;
    mark();
    if (!form.clientHeight) { showForm(); g.scrollIntoView({ block: "center" }); }
    else form.scrollTo({ top: top(g, form) - Math.max(10, hit.getBoundingClientRect().top - stage.getBoundingClientRect().top), behavior: "smooth" });
    g.querySelector<HTMLElement>("input:not([type=file]),textarea,select,[contenteditable]")?.focus({ preventScroll: true });
  });
  return {
    mark,
    // Ouvre un réglage précis (ex. un bloc qui vient d'être ajouté).
    open(key: string) {
      const g = form.querySelector<HTMLElement>(`[data-g="${key}"]`);
      if (!g) return;
      lead = form;
      g.scrollIntoView({ block: "center" });
      select(key, g);
    },
  };
}

export const EDITOR_CSS = `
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
