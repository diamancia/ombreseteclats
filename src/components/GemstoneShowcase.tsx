import Link from "next/link";
import SectionHeader from "@/components/SectionHeader";
import { STONE_TYPE_LABELS, type StoneType } from "@/lib/stones";

export type GemCard = { title: string; href: string; imageUrl?: string };

// Repli par défaut tant que l'admin n'a pas encore configuré ses propres cartes (settings.gemCards
// vide) — mêmes 4 sous-catégories de "Pierres naturelles" que lors de la mise en place initiale.
const DEFAULT_GEM_CARDS: GemCard[] = [
  { title: "Diamants", href: "/catalogue?espece=diamant", imageUrl: "/gem-diamants.jpg" },
  { title: "Pierres naturelles", href: "/catalogue?pierre=naturelle", imageUrl: "/gem-naturelles.jpg" },
  { title: "Pierres organiques", href: "/catalogue?espece=corail", imageUrl: "/gem-organiques.jpg" },
  { title: "Bijoux sur-mesure", href: "/sur-mesure", imageUrl: "/gem-sur-mesure.jpg" },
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

export default function GemstoneShowcase({ cards }: { cards?: GemCard[] }) {
  const gemCards = cards && cards.length > 0 ? cards : DEFAULT_GEM_CARDS;
  if (gemCards.length === 0) return null;
  return (
    <section className="border-t border-[var(--accent)]">
      <div className="px-[15px] pb-1.5 pt-[18px] sm:mx-auto sm:max-w-7xl sm:px-6 sm:py-10">
        <SectionHeader title="Diamants & Pierres Naturelles" href="/catalogue" linkLabel="Voir tout" />
        <p className="-mt-1.5 mb-4 text-xs text-[var(--foreground)]/60 sm:-mt-4 sm:mb-6">
          Découvrez nos créations par type de gemme et de pierre
        </p>

        {/* 4 cartes catégories — défilement lent en boucle, pause au survol */}
        <div className="overflow-hidden">
          <div className="gem-cards-track flex w-max">
            {[0, 1].map((rep) => (
              <div key={rep} className="flex flex-none gap-3 pr-3" aria-hidden={rep === 1}>
                {gemCards.map((card) => (
                  <Link
                    key={card.title}
                    href={card.href}
                    tabIndex={rep === 1 ? -1 : undefined}
                    className="group relative block h-56 w-40 flex-shrink-0 overflow-hidden rounded-lg bg-[var(--muted)] sm:h-72 sm:w-52"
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
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Pastilles espèces — défilement lent en boucle, pause au survol */}
        <div className="mt-4 overflow-hidden sm:mt-6">
          <div className="gem-pills-track flex w-max">
            {[0, 1].map((rep) => (
              <div key={rep} className="flex flex-none gap-2 pr-2" aria-hidden={rep === 1}>
                {GEM_PILLS.map((pill, i) => (
                  <Link
                    key={`${rep}-${i}`}
                    href={`/catalogue?espece=${pill.type}`}
                    tabIndex={rep === 1 ? -1 : undefined}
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
      </div>
    </section>
  );
}
