"use client";
import Link from "next/link";
import { Barlow_Condensed } from "next/font/google";

// Lettres étroites : grand texte dans un petit bouton.
const condensed = Barlow_Condensed({ subsets: ["latin"], weight: "600" });

// Ruban latéral minimal, page d'accueil uniquement — ce composant n'est monté que par
// `src/app/page.tsx`, qui est exclusivement la route "/" dans l'App Router : pas besoin de
// vérifier le chemin en JS, le fichier lui-même garantit qu'aucune autre page ne le rend.
//
// Emmène vers /catalogue (la vraie page boutique), pas un ancrage dans la page d'accueil :
// c'est déjà ainsi que "Boutique" est utilisé partout ailleurs sur le site (menu du haut,
// pied de page, titre de la page catalogue elle-même) — un scroll vers une section de
// l'accueil aurait été une destination différente de ce que "Boutique" désigne réellement.
export default function ShopRibbon() {
  return (
    <Link
      href="/catalogue"
      aria-label="Aller à la boutique"
      // z-20 : sous le bouton WhatsApp (ContactButton.tsx, z-30) au cas où un écran très court
      // les rapprocherait ; centré verticalement, donc naturellement loin de lui en pratique.
      // `active:` en plus de `hover:`/`focus-visible:` : sur mobile/tactile il n'y a pas de
      // survol, le retour visuel doit donc aussi passer par l'état pressé.
      className={`${condensed.className} fixed right-0 top-1/2 z-20 flex h-[100px] w-8 -translate-y-1/2 items-center justify-center rounded-l-sm bg-[#F4A300] text-[20px] font-semibold uppercase leading-none text-[var(--foreground)] shadow-md transition-[translate,background-color] duration-200 ease-out hover:-translate-x-[3px] hover:bg-[#D98E00] active:-translate-x-[3px] active:bg-[#D98E00] focus-visible:-translate-x-[3px] focus-visible:bg-[#D98E00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)] motion-reduce:transition-none`}
      style={{ writingMode: "vertical-rl" }}
    >
      Boutique
    </Link>
  );
}
