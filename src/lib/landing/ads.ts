// Visuels publicitaires dessinés à partir d'une landing page remplie (canvas, côté navigateur).
import { TEMPLATES, mix, opActive, opName, opRate, palette, withDefaults, type LandingContent, type TemplateKey } from "./core";

export type AdFormat = { key: string; w: number; h: number; ratio: string; label: string };
export const AD_FORMATS: AdFormat[] = [
  { key: "fil-4x5", w: 1080, h: 1350, ratio: "4:5", label: "Facebook et Instagram : fil" },
  { key: "story-9x16", w: 1080, h: 1920, ratio: "9:16", label: "Stories, Reels, TikTok, Snapchat" },
  { key: "carre-1x1", w: 1080, h: 1080, ratio: "1:1", label: "Carrousel Meta, Google" },
  { key: "pin-2x3", w: 1000, h: 1500, ratio: "2:3", label: "Pinterest" },
  { key: "large-1.91x1", w: 1200, h: 628, ratio: "1.91:1", label: "Google Display" },
];

const load = (url: string) =>
  new Promise<HTMLImageElement | null>((res) => {
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = url;
  });

export async function drawAd(k: TemplateKey, content: LandingContent, fmt: AdFormat, brand: string): Promise<HTMLCanvasElement> {
  const c = withDefaults(k, content), d = c.fields, p = palette(k, c.colors), { w, h } = fmt;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const g = cv.getContext("2d")!;
  const css = getComputedStyle(document.body);
  const fam = (v: string, fb: string) => css.getPropertyValue(v).trim() || fb;
  const serif = `${fam("--font-cormorant", "'Cormorant Garamond'")}, Georgia, serif`, sans = `${fam("--font-jost", "Jost")}, Arial, sans-serif`;
  await Promise.all([document.fonts.load(`600 60px ${serif}`), document.fonts.load(`500 30px ${sans}`)]).catch(() => {});

  const story = fmt.key.startsWith("story"), wide = w > h * 1.5;
  // Zone photo et zone texte. En 9:16, tout le texte reste hors des 14 % du haut, 35 % du bas et
  // des bords, recouverts par l'interface de Meta et de TikTok.
  const photo = wide ? [0, 0, w * 0.48, h] : story ? [0, h * 0.37, w, h * 0.45] : [0, 0, w, h * (fmt.key.startsWith("carre") ? 0.55 : 0.62)];
  const text = wide ? [w * 0.48 + 36, 36, w * 0.52 - 72, h - 72] : story ? [130, h * 0.14, w - 260, h * 0.22] : [70, photo[3] + 26, w - 140, h - photo[3] - 60];

  g.fillStyle = p.bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = p.soft;
  g.fillRect(photo[0], photo[1], photo[2], photo[3]);
  const id = TEMPLATES[k].slots.filter((s) => s[2] !== "video").map((s) => s[0]).find((s) => c.media[s]?.url);
  const img = id ? await load(c.media[id].url) : null;
  if (img) {
    const s = Math.max(photo[2] / img.naturalWidth, photo[3] / img.naturalHeight), iw = photo[2] / s, ih = photo[3] / s;
    g.drawImage(img, (img.naturalWidth - iw) / 2, (img.naturalHeight - ih) / 2, iw, ih, photo[0], photo[1], photo[2], photo[3]);
  } else {
    g.fillStyle = mix(p.ink, p.soft, 0.35);
    g.font = `500 30px ${sans}`;
    g.textAlign = "center";
    g.fillText("VOTRE PHOTO", photo[0] + photo[2] / 2, photo[1] + photo[3] / 2);
  }

  g.textAlign = "center";
  g.textBaseline = "top";
  const cx = text[0] + text[2] / 2;
  const wrap = (t: string, font: string) => {
    g.font = font;
    const out: string[] = [];
    let cur = "";
    for (const word of t.split(/\s+/)) {
      const next = cur ? cur + " " + word : word;
      if (cur && g.measureText(next).width > text[2]) { out.push(cur); cur = word; } else cur = next;
    }
    return cur ? [...out, cur] : out;
  };
  const op = opActive(d, false);
  const offer = op ? `${opName(d)} ${opRate(d)}` : "";
  const dates = op ? `Du ${d.start.split("-").reverse().join("/")} au ${d.end.split("-").reverse().join("/")}` : "";
  const sub = op ? dates : d.tagline;
  // Réduit l'ensemble jusqu'à ce que tout tienne dans la zone de texte.
  for (let z = wide ? 0.82 : 1; z > 0.3; z -= 0.05) {
    const blocks: { lines: string[]; font: string; size: number; color: string; gap: number; pill?: string }[] = [];
    const add = (t: string, weight: number, size: number, f: string, color: string, gap: number, pill?: string) => {
      if (t.trim()) { const font = `${weight} ${Math.round(size * z)}px ${f}`; blocks.push({ lines: wrap(t, font), font, size: size * z, color, gap: gap * z, pill }); }
    };
    add(brand.toUpperCase(), 500, 28, sans, p.ac, 20);
    add(d.title, 600, 92, serif, p.ink, 16);
    if (offer) add(offer, 600, 54, serif, p.opi, 20, p.op);
    add(sub, 500, 32, sans, p.ink, 22);
    if (!story) add(d.cta, 500, 32, sans, p.btni, 0, p.btn);
    const lh = 1.16, pad = (b: (typeof blocks)[0]) => (b.pill ? b.size * 0.7 : 0);
    const total = blocks.reduce((a, b) => a + b.lines.length * b.size * lh + pad(b) * 2 + b.gap, 0);
    const fits = total <= text[3] && blocks.every((b) => { g.font = b.font; return b.lines.every((l) => g.measureText(l).width + pad(b) * 2.6 <= text[2] + 1); });
    if (!fits && z > 0.36) continue;
    let y = text[1] + Math.max(0, (text[3] - total) / 2);
    for (const b of blocks) {
      g.font = b.font;
      const bh = b.lines.length * b.size * lh + pad(b) * 2;
      if (b.pill) {
        const bw = Math.max(...b.lines.map((l) => g.measureText(l).width)) + pad(b) * 2.6;
        g.fillStyle = b.pill;
        g.beginPath();
        g.roundRect(cx - bw / 2, y, bw, bh, 12);
        g.fill();
      }
      g.fillStyle = b.color;
      b.lines.forEach((l, i) => g.fillText(l, cx, y + pad(b) + i * b.size * lh + b.size * 0.06));
      y += bh + b.gap;
    }
    break;
  }
  return cv;
}
