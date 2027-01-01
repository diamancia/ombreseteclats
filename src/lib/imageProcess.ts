/**
 * Compresseur de photos du site, exécuté dans le navigateur avant chaque envoi.
 *
 * Principe : on part de la plus grande taille utile, puis on cherche la meilleure qualité qui
 * tient sous le poids demandé. La photo n'est réduite en dimensions que si baisser la qualité
 * jusqu'à QMIN (limite où la perte reste difficile à voir) ne suffit pas. Elle n'est jamais agrandie.
 */
export type ProcessOptions = {
  maxDim?: number; // plus grand côté, en pixels
  maxKB?: number; // poids à ne pas dépasser
  square?: boolean; // recadrage carré centré (vignettes rondes)
  format?: "webp" | "jpeg"; // jpeg = accepté partout (Instagram, aperçus de partage)
  keepFormat?: boolean; // envoie le fichier tel quel (icônes à fond transparent)
};
export type Compressed = { file: File; w: number; h: number; quality: number };

const QMAX = 0.92;
const QMIN = 0.78;

export async function compressImage(file: File, opts: ProcessOptions = {}): Promise<Compressed> {
  const { maxDim = 1600, maxKB = 500, square = false, format = "webp" } = opts;
  // SVG (vectoriel) et GIF (animé) : compresser les abîmerait.
  if (opts.keepFormat || file.type === "image/svg+xml" || file.type === "image/gif") return { file, w: 0, h: 0, quality: 1 };

  const src = await decode(file);
  let sw = src.width, sh = src.height, sx = 0, sy = 0;
  if (square) {
    const side = Math.min(sw, sh);
    sx = Math.floor((sw - side) / 2);
    sy = Math.floor((sh - side) / 2);
    sw = sh = side;
  }
  const limit = maxKB * 1024;
  let scale = Math.min(1, maxDim / Math.max(sw, sh));
  for (;;) {
    const w = Math.max(1, Math.round(sw * scale)), h = Math.max(1, Math.round(sh * scale));
    const canvas = draw(src, sx, sy, sw, sh, w, h, format === "jpeg");
    const last = Math.max(w, h) <= 500; // plus petit, la photo serait inutilisable
    const best = await bestQuality(canvas, format, limit, last ? 0.4 : QMIN);
    if (best || last) {
      const blob = best?.blob ?? (await encode(canvas, format, 0.4));
      const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
      const name = file.name.replace(/\.[^.]+$/, "") + "." + ext;
      if ("close" in src) (src as ImageBitmap).close();
      return { file: new File([blob], name, { type: blob.type, lastModified: Date.now() }), w, h, quality: best?.q ?? 0.4 };
    }
    scale *= 0.9;
  }
}

/** Même chose, pour les écrans qui n'ont besoin que du fichier. */
export async function processImage(file: File, opts: ProcessOptions = {}): Promise<File> {
  return (await compressImage(file, opts)).file;
}

// Recherche par moitiés de la plus haute qualité qui passe sous la limite ; null si aucune.
async function bestQuality(canvas: HTMLCanvasElement, format: "webp" | "jpeg", limit: number, min: number) {
  let blob = await encode(canvas, format, QMAX);
  if (blob.size <= limit) return { blob, q: QMAX };
  blob = await encode(canvas, format, min);
  if (blob.size > limit) return null;
  let best = { blob, q: min }, lo = min, hi = QMAX;
  for (let i = 0; i < 5; i++) {
    const q = (lo + hi) / 2, b = await encode(canvas, format, q);
    if (b.size <= limit) { best = { blob: b, q }; lo = q; } else hi = q;
  }
  return best;
}

async function encode(canvas: HTMLCanvasElement, format: "webp" | "jpeg", q: number): Promise<Blob> {
  const to = (c: HTMLCanvasElement, type: string) =>
    new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Compression impossible"))), type, q));
  if (format === "webp") {
    const b = await to(canvas, "image/webp");
    if (b.type === "image/webp") return b;
    // Safari ne sait pas écrire de WebP : JPEG sur fond blanc.
    canvas = draw(canvas, 0, 0, canvas.width, canvas.height, canvas.width, canvas.height, true);
  }
  return to(canvas, "image/jpeg");
}

function draw(src: CanvasImageSource, sx: number, sy: number, sw: number, sh: number, w: number, h: number, white: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas non supporté");
  if (white) {
    ctx.fillStyle = "#ffffff"; // le JPEG n'a pas de transparence
    ctx.fillRect(0, 0, w, h);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
  return canvas;
}

async function decode(file: File): Promise<CanvasImageSource & { width: number; height: number }> {
  try {
    if (typeof createImageBitmap === "function") return await createImageBitmap(file);
  } catch {
    /* second essai ci-dessous */
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } catch {
    throw new Error("Photo illisible par ce navigateur. Si elle vient d'un iPhone (HEIC), enregistrez-la en JPG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
