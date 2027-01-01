import { NextRequest, NextResponse } from "next/server";
import { listBlogPosts, createBlogPost } from "@/lib/db";
import { verifyUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const all = req.nextUrl.searchParams.get("all") === "true";
  if (all && !verifyUser(req, "blog")) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  try {
    return NextResponse.json(await listBlogPosts({ publishedOnly: !all }));
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Erreur" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!verifyUser(req, "blog")) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  try {
    const body = await req.json();
    const p = await createBlogPost(body);
    return NextResponse.json(p, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Erreur" }, { status: 400 });
  }
}
