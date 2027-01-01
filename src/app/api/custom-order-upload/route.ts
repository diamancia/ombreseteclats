import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { uploadFile } from "@/lib/imageStorage";
import { siteConfig } from "@/site.config";
import { isRateLimited } from "@/lib/rateLimit";

// Le type MIME servi ne dépend que de l'extension whitelistée ci-dessous, jamais de l'en-tête
// Content-Type envoyé par le client (falsifiable) — évite qu'un fichier soit stocké/servi avec
// un type trompeur (ex. text/html, vecteur de XSS si jamais affiché tel quel).
const ALLOWED_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
};
const MAX_BYTES = 8 * 1024 * 1024; // 8 Mo — marge large pour une photo de téléphone compressée

// Public, sans auth : sert uniquement à joindre une photo d'inspiration au formulaire
// sur-mesure (client anonyme, pas de session admin). Clé dédiée "custom-orders/" pour
// distinguer ces fichiers des photos produit, extension whitelistée par prudence.
export async function POST(req: NextRequest) {
  // Anti-abus : 20 uploads / 15 min par IP (formulaire anonyme, pas de compte pour limiter autrement).
  if (isRateLimited(req, "custom-order-upload", 20, 15 * 60 * 1000)) {
    return NextResponse.json({ error: "Trop d'envois. Réessayez plus tard." }, { status: 429 });
  }
  const filename = req.nextUrl.searchParams.get("filename") || "";
  const ext = (filename.split(".").pop() || "jpg").toLowerCase();
  const contentType = ALLOWED_EXT[ext];
  if (!contentType) {
    return NextResponse.json({ error: "Format d'image non supporté" }, { status: 400 });
  }
  const declaredLength = Number(req.headers.get("content-length") || 0);
  if (declaredLength > MAX_BYTES) {
    return NextResponse.json({ error: "Image trop volumineuse (8 Mo max)" }, { status: 413 });
  }
  const key = `${siteConfig.brand.storagePrefix}/custom-orders/${randomUUID()}.${ext}`;
  try {
    const bytes = Buffer.from(await req.arrayBuffer());
    if (bytes.byteLength > MAX_BYTES) {
      return NextResponse.json({ error: "Image trop volumineuse (8 Mo max)" }, { status: 413 });
    }
    const url = await uploadFile(key, bytes, contentType);
    return NextResponse.json({ url, key });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Échec de l'upload" }, { status: 500 });
  }
}
