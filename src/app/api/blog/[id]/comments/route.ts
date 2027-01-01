import { NextRequest, NextResponse } from "next/server";
import { listCommentsForPost, createComment } from "@/lib/db";
import { isRateLimited } from "@/lib/rateLimit";

// Commentaires publics — aucune authentification requise pour lire ou publier, cohérent
// avec un blog grand public (signature libre, pas de compte visiteur sur ce site).
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const comments = await listCommentsForPost(id);
  return NextResponse.json(comments);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  // Anti-spam : commentaires publics sans compte, 5 publications / 10 min par IP.
  if (isRateLimited(req, "blog-comment", 5, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Trop de commentaires envoyés. Réessayez plus tard." }, { status: 429 });
  }
  const { id } = await params;
  try {
    const body = await req.json();
    const authorName = String(body.authorName || "").trim();
    const content = String(body.content || "").trim();
    if (!authorName || !content) {
      return NextResponse.json({ error: "Nom et message requis" }, { status: 400 });
    }
    const comment = await createComment({
      postId: id,
      parentId: body.parentId || null,
      authorName: authorName.slice(0, 80),
      content: content.slice(0, 2000),
    });
    return NextResponse.json(comment, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Erreur" }, { status: 400 });
  }
}
