"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type CategoryBubble = { label: string; href: string; imageUrl?: string };

// Convention déjà en place côté settings (comme `?bestseller=1`) : c'est cet href, pas le
// libellé, qui identifie la bulle Nouveautés — robuste même si l'admin renomme son intitulé.
const PINNED_HREF = "/catalogue?new=1";
// Visuel « NEW » (liseré torsadé bronze) utilisé tant que l'admin n'a pas choisi d'image pour la bulle.
const PINNED_IMAGE = "/bulle-new-torsade.jpg";

function Bubble({ b, ariaHidden, pinned }: { b: CategoryBubble; ariaHidden?: boolean; pinned?: boolean }) {
  const imageUrl = b.imageUrl || (pinned ? PINNED_IMAGE : undefined);

  return (
    <Link
      href={b.href}
      aria-hidden={ariaHidden}
      tabIndex={ariaHidden ? -1 : undefined}
      draggable={false}
      className="group relative mx-4 flex w-[84px] flex-shrink-0 select-none flex-col items-center gap-1.5 sm:w-[101px]"
    >
      {/* Anneau radar — se propage depuis la bulle et s'estompe, en boucle, pour attirer l'œil
          sur "Nouveautés" sans bouger la bulle elle-même. */}
      {pinned && (
        <>
          <span className="radar-ping pointer-events-none absolute left-1/2 top-0 h-[67px] w-[67px] rounded-full border-2 border-[var(--rose-gold)] sm:h-[84px] sm:w-[84px]" />
          <span className="radar-ping-delayed pointer-events-none absolute left-1/2 top-0 h-[67px] w-[67px] rounded-full border-2 border-[var(--rose-gold)] sm:h-[84px] sm:w-[84px]" />
        </>
      )}
      <div className={`relative h-[67px] w-[67px] overflow-hidden rounded-full bg-[var(--muted)] ring-1 ring-[var(--accent)] transition-transform group-hover:scale-105 sm:h-[84px] sm:w-[84px] ${pinned ? "new-pulse" : ""}`}>
        {imageUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={imageUrl} alt="" draggable={false} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-serif text-lg text-[var(--primary)]/60">
            {b.label?.[0]?.toUpperCase() || "?"}
          </div>
        )}
        {pinned && <span aria-hidden="true" className="new-shimmer pointer-events-none absolute" />}
      </div>
      <span className="text-center text-[10px] font-medium uppercase tracking-wide text-[var(--foreground)]/80 group-hover:text-[var(--primary)]">
        {b.label}
      </span>
    </Link>
  );
}

const ROTATE_INTERVAL_MS = 10000; // chaque bulle avance d'un cran toutes les 10 secondes
const STEP_DURATION_MS = 1800; // durée du glissement d'un cran — lent et posé, avec un arrêt marqué entre deux pas
const RESUME_DELAY = 2500; // ms avant reprise du défilement auto après une interaction manuelle

// Rangée de catégories en bulles, sous le header — admin-éditable depuis Paramètres
// (settings.categoryBubbles). "Nouveautés" reste figée à gauche (hors piste défilante) et
// clignote doucement ; les autres bulles avancent d'un cran toutes les 10 secondes dans leur
// propre piste, qui les fait disparaître à son bord gauche sans jamais toucher la bulle figée.
// Reste aussi manipulable à la main : swipe tactile natif, molette/trackpad natifs, glisser-
// déposer à la souris. Le groupe de bulles est répété assez de fois pour dépasser la largeur de
// l'écran, sinon il n'y a tout simplement rien à faire défiler ; on rembobine après un groupe
// complet, la suite étant identique au pixel près. Masquée si la liste est vide.
export default function CategoryBubbles({ bubbles }: { bubbles: CategoryBubble[] }) {
  const all = (bubbles || []).filter((b) => b.label?.trim() && b.href?.trim());
  const pinnedBubble = all.find((b) => b.href === PINNED_HREF);
  const items = pinnedBubble ? all.filter((b) => b !== pinnedBubble) : all;

  const trackRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dragRef = useRef({ dragging: false, startX: 0, startScroll: 0, moved: false });
  // Position réelle en flottant, tenue à part de `scrollLeft` (arrondi par le navigateur) pour
  // ne pas perdre la position de départ du prochain pas entre deux intervalles de 10 s.
  const posRef = useRef(0);
  const tweenFrameRef = useRef<number | undefined>(undefined);
  const [repeats, setRepeats] = useState(2);

  // Nombre de copies nécessaires pour que le contenu déborde franchement (deux largeurs
  // d'écran), recalculé quand la taille change — sans débordement, aucun défilement possible.
  useEffect(() => {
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
  }, [items.length]);

  useEffect(() => {
    if (items.length === 0) return;
    const track = trackRef.current;
    if (!track) return;

    function stepOnce() {
      if (!track || pausedRef.current) return;
      const groupWidth = groupRef.current?.offsetWidth || 0;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (groupWidth <= 0 || maxScroll <= 1) return;

      const itemStep = groupWidth / items.length;
      const from = posRef.current;
      const to = from + itemStep;
      const start = performance.now();

      function tick(now: number) {
        if (!track || pausedRef.current) return; // l'utilisateur a repris la main en cours de route
        const t = Math.min(1, (now - start) / STEP_DURATION_MS);
        const eased = 1 - Math.pow(1 - t, 3);
        let pos = from + (to - from) * eased;
        // Le contenu se répète tous les `groupWidth` px : au-delà, un recalage modulo
        // affiche exactement les mêmes bulles, donc invisible malgré le "retour en arrière".
        const visualPos = pos % groupWidth;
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
  }, [items.length, repeats]);

  function pause() {
    pausedRef.current = true;
    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
  }
  function scheduleResume() {
    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
    resumeTimeoutRef.current = setTimeout(() => {
      // L'utilisateur a la main : on se recale sur sa position avant de reprendre les pas auto.
      const track = trackRef.current;
      if (track) posRef.current = track.scrollLeft;
      pausedRef.current = false;
    }, RESUME_DELAY);
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return; // tactile : scroll natif au swipe
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = { dragging: true, startX: e.clientX, startScroll: track.scrollLeft, moved: false };
    pause();
    track.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.dragging) return;
    // Filet de sécurité : si le bouton de la souris n'est plus réellement enfoncé (relâché
    // hors de la zone, pointerup manqué sur certains trackpads précis), on arrête le drag au
    // lieu de continuer à faire défiler la piste au simple survol du curseur.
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

  // Filet de sécurité au niveau fenêtre : si le relâchement du bouton a lieu hors de la piste
  // (ou que l'événement est perdu), on sort quand même du mode glissement.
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
  function onClickCapture(e: React.MouseEvent<HTMLDivElement>) {
    if (dragRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragRef.current.moved = false;
    }
  }

  if (all.length === 0) return null;

  return (
    <div className="flex items-center overflow-hidden border-b border-[#E3F0E9] bg-[#F8FCFA] py-3">
      {pinnedBubble && <Bubble b={pinnedBubble} pinned />}

      {items.length > 0 && (
        <div
          ref={trackRef}
          className="bubbles-track flex min-w-0 flex-1 cursor-grab select-none overflow-x-auto active:cursor-grabbing"
          style={{ maskImage: "linear-gradient(to right, transparent 0, black 24px)" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={onClickCapture}
          onMouseEnter={pause}
          onMouseLeave={scheduleResume}
          onTouchStart={pause}
          onTouchEnd={scheduleResume}
          onWheel={() => {
            pause();
            scheduleResume();
          }}
        >
          {Array.from({ length: repeats }, (_, rep) => (
            <div
              key={rep}
              ref={rep === 0 ? groupRef : undefined}
              className="bubbles-track-group flex flex-none"
            >
              {items.map((b, i) => (
                <Bubble key={`${rep}-${i}`} b={b} ariaHidden={rep > 0} />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
