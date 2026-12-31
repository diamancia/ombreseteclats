"use client";
import Link from "next/link";
import { Barlow_Condensed } from "next/font/google";

// Lettres étroites : grand texte dans un petit bouton.
const condensed = Barlow_Condensed({ subsets: ["latin"], weight: "600" });

// Ruban latéral "Blog", accueil uniquement — même mécanique que ShopRibbon.tsx (même couleur
// orange safran, mêmes dimensions), positionné juste en dessous via `top: calc(50% + 58px)`
// pendant que ShopRibbon reste centré par `top-1/2 -translate-y-1/2` (50px de moitié de hauteur
// + 8px d'écart).
export default function BlogRibbon() {
  return (
    <Link
      href="/blog"
      aria-label="Aller au blog"
      className={`${condensed.className} fixed right-0 z-20 flex h-[100px] w-8 items-center justify-center rounded-l-sm bg-[#F4A300] text-[20px] font-semibold uppercase leading-none text-[var(--foreground)] shadow-md transition-[translate,background-color] duration-200 ease-out hover:-translate-x-[3px] hover:bg-[#D98E00] active:-translate-x-[3px] active:bg-[#D98E00] focus-visible:-translate-x-[3px] focus-visible:bg-[#D98E00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)] motion-reduce:transition-none`}
      style={{ writingMode: "vertical-rl", top: "calc(50% + 58px)" }}
    >
      Blog
    </Link>
  );
}
