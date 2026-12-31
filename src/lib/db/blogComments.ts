import { db, throwIfError } from "./client";

export type BlogComment = {
  _id: string;
  postId: string;
  parentId: string | null;
  authorName: string;
  content: string;
  createdAt: string;
};

function fromDbBlogComment(row: any): BlogComment {
  return {
    _id: row.id,
    postId: row.post_id,
    parentId: row.parent_id,
    authorName: row.author_name,
    content: row.content,
    createdAt: row.created_at,
  };
}

export async function listCommentsForPost(postId: string): Promise<BlogComment[]> {
  const rows = throwIfError(
    await db().from("blog_comments").select("*").eq("post_id", postId).order("created_at", { ascending: true })
  );
  return (rows || []).map(fromDbBlogComment);
}

export async function createComment(patch: {
  postId: string;
  parentId?: string | null;
  authorName: string;
  content: string;
}): Promise<BlogComment> {
  const row = throwIfError(
    await db()
      .from("blog_comments")
      .insert({
        post_id: patch.postId,
        parent_id: patch.parentId || null,
        author_name: patch.authorName,
        content: patch.content,
      })
      .select("*")
      .single()
  );
  return fromDbBlogComment(row);
}

export async function deleteComment(id: string): Promise<void> {
  throwIfError(await db().from("blog_comments").delete().eq("id", id));
}
