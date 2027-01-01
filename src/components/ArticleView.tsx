"use client";
import { ARTICLE_CSS } from "@/lib/article/core";

// Article rendu côté serveur ; ici, seulement le curseur « croquis / bijou ».
export default function ArticleView({ html, className = "" }: { html: string; className?: string }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: ARTICLE_CSS }} />
      <div
        className={className}
        onInput={(e) => {
          const el = e.target as HTMLInputElement;
          if (el.type === "range") el.parentElement?.style.setProperty("--p", `${el.value}%`);
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </>
  );
}
