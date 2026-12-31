"use client";
import { useState } from "react";
import { MessageCircle } from "lucide-react";

type Comment = {
  _id: string;
  parentId: string | null;
  authorName: string;
  content: string;
  createdAt: string;
};

// Commentaires publics avec un seul niveau de réponse (pas de fil à l'infini) — suffisant pour
// un blog de bijouterie, et plus simple à lire que des réponses imbriquées sans fin.
export default function BlogComments({ postId, initialComments }: { postId: string; initialComments: Comment[] }) {
  const [comments, setComments] = useState(initialComments);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const topLevel = comments.filter((c) => !c.parentId);
  const repliesOf = (id: string) => comments.filter((c) => c.parentId === id);

  async function submit() {
    if (!name.trim() || !message.trim()) {
      setError("Merci d'indiquer ton nom et ton message.");
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/blog/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName: name, content: message, parentId: replyTo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      setComments([...comments, data]);
      setMessage("");
      setReplyTo(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
  }

  return (
    <div className="mt-12 border-t border-[var(--accent)] pt-8">
      <h2 className="mb-6 flex items-center gap-2 font-serif text-2xl">
        <MessageCircle className="h-5 w-5 text-[var(--primary)]" />
        Commentaires {comments.length > 0 && `(${comments.length})`}
      </h2>

      <div className="space-y-5">
        {topLevel.map((c) => (
          <div key={c._id}>
            <div className="rounded-lg bg-[var(--muted)] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-medium">{c.authorName}</p>
                <p className="text-xs text-[var(--foreground)]/50">{formatDate(c.createdAt)}</p>
              </div>
              <p className="mt-1 text-sm text-[var(--foreground)]/80">{c.content}</p>
              <button
                type="button"
                onClick={() => setReplyTo(replyTo === c._id ? null : c._id)}
                className="mt-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)] hover:underline"
              >
                {replyTo === c._id ? "Annuler" : "Répondre"}
              </button>
            </div>
            {repliesOf(c._id).map((r) => (
              <div key={r._id} className="ml-8 mt-2 rounded-lg bg-[var(--muted)]/60 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-medium">{r.authorName}</p>
                  <p className="text-xs text-[var(--foreground)]/50">{formatDate(r.createdAt)}</p>
                </div>
                <p className="mt-1 text-sm text-[var(--foreground)]/80">{r.content}</p>
              </div>
            ))}
            {replyTo === c._id && (
              <div className="ml-8 mt-2 rounded-lg border border-[var(--accent)] p-4">
                <CommentForm name={name} setName={setName} message={message} setMessage={setMessage} />
                <button
                  type="button"
                  onClick={submit}
                  disabled={sending}
                  className="mt-3 rounded-sm bg-[var(--primary)] px-5 py-2 text-xs font-semibold uppercase tracking-widest text-[var(--background)] hover:bg-[var(--primary-dark)] disabled:opacity-60"
                >
                  {sending ? "…" : "Répondre"}
                </button>
              </div>
            )}
          </div>
        ))}
        {topLevel.length === 0 && <p className="text-sm text-[var(--foreground)]/60">Sois le premier à commenter.</p>}
      </div>

      {!replyTo && (
        <div className="mt-6 rounded-lg border border-[var(--accent)] p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]/60">Laisser un commentaire</p>
          <CommentForm name={name} setName={setName} message={message} setMessage={setMessage} />
          {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
          <button
            type="button"
            onClick={submit}
            disabled={sending}
            className="mt-3 rounded-sm bg-[var(--primary)] px-5 py-2 text-xs font-semibold uppercase tracking-widest text-[var(--background)] hover:bg-[var(--primary-dark)] disabled:opacity-60"
          >
            {sending ? "…" : "Publier"}
          </button>
        </div>
      )}
      {replyTo && error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}

function CommentForm({
  name,
  setName,
  message,
  setMessage,
}: {
  name: string;
  setName: (v: string) => void;
  message: string;
  setMessage: (v: string) => void;
}) {
  return (
    <div className="space-y-3">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Ton nom"
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[var(--primary)] focus:outline-none"
      />
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={3}
        placeholder="Ton message"
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[var(--primary)] focus:outline-none"
      />
    </div>
  );
}
