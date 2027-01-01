import { db, throwIfError } from "./client";

export type BlogPost = {
  _id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  content: string;
  images: string[];
  author?: string | null;
  category?: string | null;
  // Articles indépendants par langue (pas des traductions liées) — "ar" affiche l'article en
  // RTL avec une police arabe (src/lib/arabicFont.ts), sans toucher au reste du site.
  language: "fr" | "ar";
  published: boolean;
  // Article par blocs (src/lib/article/core.ts) ; vide pour les articles de l'ancien éditeur.
  design?: Record<string, any> | null;
  createdAt: string;
  updatedAt: string;
};

function fromDbBlogPost(row: any): BlogPost {
  return {
    _id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content || "",
    images: row.images || [],
    author: row.author,
    category: row.category,
    language: row.language || "fr",
    published: row.published,
    design: row.design || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toDbBlogPost(patch: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(patch)) {
    if (key === "_id" || key === "createdAt" || key === "updatedAt") continue;
    out[key] = value;
  }
  return out;
}

export async function listBlogPosts({ publishedOnly = false }: { publishedOnly?: boolean } = {}): Promise<BlogPost[]> {
  let query = db().from("blog_posts").select("*").order("created_at", { ascending: false });
  if (publishedOnly) query = query.eq("published", true);
  const rows = throwIfError(await query);
  return (rows || []).map(fromDbBlogPost);
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const { data, error } = await db().from("blog_posts").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data ? fromDbBlogPost(data) : null;
}

export async function createBlogPost(patch: Record<string, any>): Promise<BlogPost> {
  const row = throwIfError(await db().from("blog_posts").insert(toDbBlogPost(patch)).select("*").single());
  return fromDbBlogPost(row);
}

export async function updateBlogPost(id: string, patch: Record<string, any>): Promise<BlogPost> {
  const row = throwIfError(
    await db().from("blog_posts").update(toDbBlogPost(patch)).eq("id", id).select("*").single()
  );
  return fromDbBlogPost(row);
}

export async function deleteBlogPost(id: string): Promise<void> {
  throwIfError(await db().from("blog_posts").delete().eq("id", id));
}
