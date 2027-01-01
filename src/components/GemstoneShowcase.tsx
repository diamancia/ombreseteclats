"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import SectionHeader from "@/components/SectionHeader";
import { STONE_TYPE_LABELS, type StoneType } from "@/lib/stones";

export type GemCard = { title: string; href: string; imageUrl?: string; description?: string };

// Repli par défaut tant que l'admin n'a pas encore configuré ses propres cartes (settings.gemCards
// vide) — mêmes 4 sous-catégories de "Pierres naturelles" que lors de la mise en place initiale.
const DEFAULT_GEM_CARDS: GemCard[] = [
  {
    title: "Diamants",
    href: "/catalogue?espece=diamant",
    imageUrl: "/gem-diamants.jpg",
    description: "Naturels ou de laboratoire, de différentes catégories et qualités, choisis avec soin pour vous.",
  },
  {
    title: "Pierres naturelles",
    href: "/catalogue?pierre=naturelle",
    imageUrl: "/gem-naturelles.jpg",
    description: "Rubis, saphirs, émeraudes… des pierres authentiques sélectionnées pour leur éclat.",
  },
  {
    title: "Pierres organiques",
    href: "/catalogue?espece=corail",
    imageUrl: "/gem-organiques.jpg",
    description: "Corail, perles, ambre : la beauté brute offerte par la nature.",
  },
  {
    title: "Bijoux sur-mesure",
    href: "/sur-mesure",
    imageUrl: "/gem-sur-mesure.jpg",
    description: "Une pièce unique, pensée et façonnée rien que pour vous.",
  },
];

// Pastilles texte + emoji — une par espèce demandée, pas de photo nécessaire. Chaque pastille
// renvoie vers le filtre `?espece=` correspondant (la plupart n'ont pas encore de stock taggé,
// comme pour la rangée StoneTypeRow existante : le catalogue affichera "Aucun produit" jusqu'à
// ce qu'une pièce soit qualifiée avec cette espèce côté admin).
const GEM_PILLS: { type: StoneType; emoji: string }[] = [
  { type: "tanzanite", emoji: "💜" },
  { type: "diamant", emoji: "💎" },
  { type: "diamant_laboratoire", emoji: "🔬" },
  { type: "amethyste", emoji: "🟣" },
  { type: "citrine", emoji: "💛" },
  { type: "rubis", emoji: "❤️" },
  { type: "saphir", emoji: "💙" },
  { type: "agate", emoji: "🪨" },
  { type: "onyx", emoji: "⚫" },
  { type: "peridot", emoji: "💚" },
  { type: "aventurine", emoji: "🟢" },
  { type: "aigue_marine", emoji: "🩵" },
  { type: "amazonite", emoji: "🟩" },
  { type: "calcedoine", emoji: "🤍" },
  { type: "opale", emoji: "✨" },
  { type: "perle", emoji: "🫧" },
  { type: "corail", emoji: "🪸" },
  { type: "turquoise", emoji: "🔵" },
  { type: "alexandrite", emoji: "💠" },
];

const ROTATE_INTERVAL_MS = 10000; // chaque pas toutes les 10 secondes — même cadence que CategoryBubbles
const STEP_DURATION_MS = 1800; // glissement lent et posé
const RESUME_DELAY = 2500; // ms avant reprise du défilement auto après une interaction manuelle

// Reprend le mécanisme de défilement de CategoryBubbles.tsx (pas-à-pas minuté + glisser à la
// souris + swipe/molette natifs + pause au survol), plutôt qu'un marquee CSS passif qu'on ne
// peut pas interrompre pour cliquer dessus. Même hook pour la rangée de cartes et celle des
// pastilles — seul le nombre d'éléments change.
//
// `bounce: true` (cartes) : une seule copie des éléments (pas de duplication qui donne
// l'impression d'un défilement infini) — on avance pas à pas jusqu'au dernier, puis on revient
// glisser jusqu'au début et le cycle reprend. `bounce: false` (pastilles, liste longue) :
// contenu dupliqué et recalé modulo, boucle continue sans "retour visible" en arrière.
function useStepScroll(itemCount: number, { bounce = false }: { bounce?: boolean } = {}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dragRef = useRef({ dragging: false, startX: 0, startScroll: 0, moved: false });
  const posRef = useRef(0);
  const indexRef = useRef(0);
  const tweenFrameRef = useRef<number | undefined>(undefined);
  const [repeats, setRepeats] = useState(bounce ? 1 : 2);

  useEffect(() => {
    if (bounce) return; // une seule copie, jamais recalculée
    const track = trackRef.current;
    const group = groupRef.current;
    if (!track || !group) return;
    function measure() {
      const groupWidth = group!.offsetWidth;
      if (groupWidth <= 0) return;
      setRepeats(Math.max(2, Math.ceil((track!.clientWidth * 2) / groupWidth)));
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(group);
    return () => observer.disconnect();
  }, [itemCount, bounce]);

  useEffect(() => {
    if (itemCount === 0) return;
    const track = trackRef.current;
    if (!track) return;

    function stepOnce() {
      if (!track || pausedRef.current) return;
      const groupWidth = groupRef.current?.offsetWidth || 0;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (groupWidth <= 0 || maxScroll <= 1) return;

      const itemStep = groupWidth / itemCount;
      const from = posRef.current;
      let to: number;
      if (bounce) {
        indexRef.current = (indexRef.current + 1) % itemCount;
        // Dernier index atteint : on revient au tout début plutôt que de continuer à défiler
        // vers un contenu dupliqué qui n'existe pas ici.
        to = indexRef.current === 0 ? 0 : Math.min(indexRef.current * itemStep, maxScroll);
      } else {
        to = from + itemStep;
      }
      const start = performance.now();

      function tick(now: number) {
        if (!track || pausedRef.current) return;
        const t = Math.min(1, (now - start) / STEP_DURATION_MS);
        const eased = 1 - Math.pow(1 - t, 3);
        let pos = from + (to - from) * eased;
        const visualPos = bounce ? pos : pos % groupWidth;
        posRef.current = visualPos;
        track.scrollLeft = visualPos;
        if (t < 1) tweenFrameRef.current = requestAnimationFrame(tick);
      }
      tweenFrameRef.current = requestAnimationFrame(tick);
    }

    const interval = setInterval(stepOnce, ROTATE_INTERVAL_MS);
    return () => {
      clearInterval(interval);
      if (tweenFrameRef.current) cancelAnimationFrame(tweenFrameRef.current);
    };
  }, [itemCount, repeats, bounce]);

  function pause() {
    pausedRef.current = true;
    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
  }
  function scheduleResume() {
    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
    resumeTimeoutRef.current = setTimeout(() => {
      const track = trackRef.current;
      if (track) {
        posRef.current = track.scrollLeft;
        if (bounce) {
          const groupWidth = groupRef.current?.offsetWidth || 0;
          const itemStep = groupWidth / itemCount || 1;
          // Resynchronise l'index sur la position réelle après un glisser manuel, sinon le
          // prochain pas automatique repartirait d'un index obsolète.
          indexRef.current = Math.round(posRef.current / itemStep) % itemCount;
        }
      }
      pausedRef.current = false;
    }, RESUME_DELAY);
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = { dragging: true, startX: e.clientX, startScroll: track.scrollLeft, moved: false };
    pause();
    track.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.dragging) return;
    if ((e.buttons & 1) === 0) {
      endDrag();
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 3) dragRef.current.moved = true;
    track.scrollLeft = dragRef.current.startScroll - dx;
  }
  function endDrag() {
    if (dragRef.current.dragging) {
      dragRef.current.dragging = false;
      scheduleResume();
    }
  }
  function onClickCapture(e: React.MouseEvent<HTMLDivElement>) {
    if (dragRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current.moved = false;
    }
  }

  useEffect(() => {
    function onWindowPointerUp() {
      if (dragRef.current.dragging) endDrag();
    }
    window.addEventListener("pointerup", onWindowPointerUp);
    window.addEventListener("pointercancel", onWindowPointerUp);
    return () => {
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerUp);
    };
  }, []);

  return {
    trackRef,
    groupRef,
    repeats,
    trackProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerLeave: endDrag,
      onPointerCancel: endDrag,
      onClickCapture,
      onMouseEnter: pause,
      onMouseLeave: scheduleResume,
      onTouchStart: pause,
      onTouchEnd: scheduleResume,
      onWheel: () => {
        pause();
        scheduleResume();
      },
    },
  };
}

export default function GemstoneShowcase({ cards }: { cards?: GemCard[] }) {
  const gemCards = cards && cards.length > 0 ? cards : DEFAULT_GEM_CARDS;
  const cardsScroll = useStepScroll(gemCards.length, { bounce: true });
  const pillsScroll = useStepScroll(GEM_PILLS.length);
  if (gemCards.length === 0) return null;

  return (
    <section className="border-t border-[var(--accent)]">
      <div className="px-[15px] pb-1.5 pt-[18px] sm:mx-auto sm:max-w-7xl sm:px-6 sm:py-10">
        <SectionHeader title="Diamants & Pierres Naturelles" href="/catalogue" linkLabel="Voir tout" />
        <p className="-mt-1.5 mb-4 text-xs text-[var(--foreground)]/60 sm:-mt-4 sm:mb-6">
          Découvrez nos créations par type de gemme et de pierre
        </p>

        {/* 4+ cartes catégories — défilement pas-à-pas lent, glissable à la souris/au doigt */}
        <div
          ref={cardsScroll.trackRef}
          className="gem-track flex cursor-grab select-none overflow-x-auto active:cursor-grabbing"
          {...cardsScroll.trackProps}
        >
          {Array.from({ length: cardsScroll.repeats }, (_, rep) => (
            <div
              key={rep}
              ref={rep === 0 ? cardsScroll.groupRef : undefined}
              className="flex flex-none gap-3 pr-3"
            >
              {gemCards.map((card, i) => (
                <div key={`${rep}-${i}`} className="flex w-40 flex-shrink-0 flex-col gap-2 sm:w-52">
                  <Link
                    href={card.href}
                    draggable={false}
                    tabIndex={rep > 0 ? -1 : undefined}
                    aria-hidden={rep > 0}
                    className="group relative block h-56 w-40 overflow-hidden rounded-lg bg-[var(--muted)] sm:h-72 sm:w-52"
                  >
                    {card.imageUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        draggable={false}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
                    <span className="absolute bottom-3 left-0 right-0 text-center text-sm font-medium uppercase tracking-wide text-white sm:text-base">
                      {card.title}
                    </span>
                  </Link>
                  {card.description && (
                    <div>
                      <p className="text-xs leading-snug text-[var(--foreground)]/70">{card.description}</p>
                      <Link
                        href={card.href}
                        tabIndex={rep > 0 ? -1 : undefined}
                        aria-hidden={rep > 0}
                        className="mt-1 inline-block text-[11px] font-semibold uppercase tracking-[0.03em] text-[var(--primary-dark)] hover:underline"
                      >
                        Explorer →
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Pastilles espèces — même mécanisme de défilement pas-à-pas */}
        <div
          ref={pillsScroll.trackRef}
          className="gem-track mt-4 flex cursor-grab select-none overflow-x-auto active:cursor-grabbing sm:mt-6"
          {...pillsScroll.trackProps}
        >
          {Array.from({ length: pillsScroll.repeats }, (_, rep) => (
            <div
              key={rep}
              ref={rep === 0 ? pillsScroll.groupRef : undefined}
              className="flex flex-none gap-2 pr-2"
            >
              {GEM_PILLS.map((pill, i) => (
                <Link
                  key={`${rep}-${i}`}
                  href={`/catalogue?espece=${pill.type}`}
                  draggable={false}
                  tabIndex={rep > 0 ? -1 : undefined}
                  aria-hidden={rep > 0}
                  className="flex flex-shrink-0 items-center gap-1.5 rounded-full border border-[var(--accent)] bg-[var(--card)] px-3.5 py-2 text-xs font-medium text-[var(--foreground)]/80 transition-colors hover:border-[var(--rose-gold)] hover:text-[var(--primary)]"
                >
                  <span aria-hidden>{pill.emoji}</span>
                  {STONE_TYPE_LABELS[pill.type]}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
