import { NextRequest, NextResponse } from "next/server";
import { deleteComment } from "@/lib/db";
import { verifyUser } from "@/lib/auth";

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ commentId: string }> }) {
  if (!verifyUser(req, "blog")) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const { commentId } = await params;
  try {
    await deleteComment(commentId);
    return NextResponse.json({ message: "Commentaire supprimé" });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Erreur" }, { status: 400 });
  }
}
