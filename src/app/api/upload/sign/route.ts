import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { signUpload } from "@/lib/imageStorage";
import { verifyUser } from "@/lib/auth";
import { siteConfig } from "@/site.config";

// Lien d'envoi direct vers Supabase Storage pour les vidéos : l'hébergeur limite la taille des
// fichiers qui passent par nos routes API.
export async function POST(req: NextRequest) {
  if (!verifyUser(req)) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  try {
    return NextResponse.json(await signUpload(`${siteConfig.brand.storagePrefix}/${randomUUID()}.mp4`));
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Échec de l'envoi" }, { status: 500 });
  }
}
