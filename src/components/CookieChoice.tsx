"use client";
import { COOKIE_KEY } from "@/lib/storage";

export default function CookieChoice() {
  return (
    <button
      type="button"
      onClick={() => {
        try {
          localStorage.removeItem(COOKIE_KEY);
        } catch {}
        window.location.reload();
      }}
      className="mt-6 rounded-lg border border-[var(--primary)] px-5 py-3 text-sm font-semibold"
    >
      Modifier mon choix de cookies
    </button>
  );
}
