"use client";
import { compressImage, ProcessOptions } from "./imageProcess";
import { TOKEN_KEY } from "./storage";

function authHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const t = localStorage.getItem(TOKEN_KEY);
  return t ? { Authorization: `Bearer ${t}` } : {};
}

export async function adminFetch(url: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// Taille et poids maximum par usage. Les photos de produits restent en JPEG : Instagram n'accepte
// pas le WebP (publication automatique).
export const IMAGE_PRESETS = {
  product: { maxDim: 1600, maxKB: 400, format: "jpeg" } as ProcessOptions,
  square: { maxDim: 1000, maxKB: 200, square: true } as ProcessOptions,
  thumbnail: { maxDim: 500, maxKB: 80, square: true } as ProcessOptions,
  hero: { maxDim: 2000, maxKB: 500 } as ProcessOptions,
};

// Compresse puis envoie ; rend aussi le résultat de la compression (affiché par les éditeurs).
export async function uploadCompressed(file: File, preset: ProcessOptions): Promise<{ url: string; w: number; h: number; kb: number }> {
  const { file: out, w, h } = await compressImage(file, preset);
  const res = await fetch(`/api/upload?filename=${encodeURIComponent(out.name)}`, {
    method: "POST",
    headers: { "Content-Type": out.type || "application/octet-stream", ...authHeaders() },
    body: out,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  return { url: (await res.json()).url as string, w, h, kb: Math.ceil(out.size / 1024) };
}

export async function uploadImage(file: File, preset: ProcessOptions = IMAGE_PRESETS.product): Promise<string> {
  return (await uploadCompressed(file, preset)).url;
}

// Vidéo MP4 : envoyée directement à Supabase Storage, sans passer par notre serveur.
export async function uploadVideo(file: File): Promise<string> {
  const { signedUrl, url } = await adminFetch("/api/upload/sign", { method: "POST" });
  const res = await fetch(signedUrl, { method: "PUT", headers: { "Content-Type": "video/mp4" }, body: file });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || body.error || `HTTP ${res.status}`);
  }
  return url;
}
