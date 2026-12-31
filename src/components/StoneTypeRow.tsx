import Link from "next/link";

// Rangée de pierres de base, juste sous les bulles catégories — ligne de 4 (Saphir, Rubis,
// Émeraude, Diamant) puis ligne de 2 (Corail, Perle). Chaque bouton mène directement au stock
// filtré par espèce (`/catalogue?espece=`), pas de page intermédiaire.
const STONE_BUTTONS: { type: string; label: string; imageUrl: string }[][] = [
  [
    { type: "saphir", label: "Saphir", imageUrl: "/stones/saphir.png" },
    { type: "rubis", label: "Rubis", imageUrl: "/stones/rubis.png" },
    { type: "emeraude", label: "Émeraude", imageUrl: "/stones/emeraude.png" },
    { type: "diamant", label: "Diamant", imageUrl: "/stones/diamant.png" },
  ],
  [
    { type: "corail", label: "Corail", imageUrl: "/stones/corail.png" },
    { type: "perle", label: "Perle", imageUrl: "/stones/perle.png" },
  ],
];

export default function StoneTypeRow() {
  return (
    <div className="border-t border-[#E3F0E9] bg-[#F8FCFA] py-2">
      <div className="mx-auto flex max-w-xs flex-col items-center gap-[12px] px-2 min-[360px]:px-6">
        {STONE_BUTTONS.map((row, i) => (
          <div key={i} className="flex w-full justify-center gap-2 min-[360px]:gap-[12px]">
            {row.map((stone) => (
              <Link
                key={stone.type}
                href={`/catalogue?espece=${stone.type}`}
                className="group flex flex-col items-center gap-1"
              >
                <div className="h-[min(5rem,19vw)] w-[min(5rem,19vw)] overflow-hidden rounded-full transition-transform group-hover:scale-105 sm:h-24 sm:w-24">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={stone.imageUrl} alt={stone.label} className="h-full w-full object-cover" />
                </div>
                <span className="text-center text-[10px] font-medium uppercase tracking-wide text-[var(--foreground)]/80 group-hover:text-[var(--primary)]">
                  {stone.label}
                </span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
