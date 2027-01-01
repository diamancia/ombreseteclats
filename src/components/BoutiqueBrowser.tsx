"use client";
import { useState } from "react";
import Link from "next/link";
import AddToCartButton from "./AddToCartButton";
import ProductBadges, { ProductSecondaryBadge } from "./ProductBadges";
import ProductPrice from "./ProductPrice";
import { effectivePrice } from "@/lib/pricing";
import StoneIcon from "./StoneIcon";
import { stoneLabel, type StoneOption } from "@/lib/stones";
import type { MetalType } from "@/lib/metals";

type Tab = "bagues" | "bracelets" | "colliers" | "boucles" | "broches";

const TABS: { key: Tab; label: string }[] = [
  { key: "bagues", label: "Bagues" },
  { key: "bracelets", label: "Bracelets" },
  { key: "colliers", label: "Colliers" },
  { key: "boucles", label: "Boucles" },
  { key: "broches", label: "Broches" },
];

// Le premier cran (0) n'applique aucun budget.
const BUDGET_STEPS = [0, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000];
const LAST = BUDGET_STEPS.length - 1;

// « Autres » : toute pièce avec une pierre absente de la liste.
const OTHER = "autres";

const fold = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Rattache un produit à l'un des 5 onglets : le type de bijou saisi dans l'admin, sinon le nom
// de la catégorie (ou de sa catégorie parente). Les pierres vendues seules n'ont pas d'onglet :
// elles se trouvent avec le filtre « Pierre ».
function tabOf(p: any, categories: any[]): Tab | null {
  const cat = categories.find((c) => c._id === p.category?._id);
  const parent = categories.find((c) => c._id === cat?.parent);
  const names = fold([p.category?.name, parent?.name].filter(Boolean).join(" "));
  const type: string = p.jewelryType || "";
  if (type === "lot_pierres") return null;
  if (/broche/.test(names)) return "broches";
  if (type === "bague" || /bague|chevaliere|alliance/.test(names)) return "bagues";
  if (type === "bracelet" || /bracelet|gourmette/.test(names)) return "bracelets";
  if (type === "collier" || type === "cordon" || type === "perles" || /collier|cordon|pendentif/.test(names)) return "colliers";
  if (type === "boucle_oreille" || /boucle/.test(names)) return "boucles";
  return null;
}

function metalTag(p: any, metalTypes: MetalType[]) {
  if (!p.metal) return null;
  const label = metalTypes.find((m) => m.key === p.metal)?.label || p.metal;
  const gold = String(p.metal).startsWith("or");
  return { label: label.replace("carats", "ct"), bg: gold ? "#F6E2A6" : "#E6E8EA" };
}

export type BoutiqueInitial = {
  cat?: string;
  genre?: string;
  metal?: string;
  pierre?: string;
  espece?: string;
  min?: number;
  max?: number;
  promo?: boolean;
  isNew?: boolean;
  bestseller?: boolean;
};

export default function BoutiqueBrowser({
  products,
  categories,
  metalTypes,
  stoneOptions,
  initial,
}: {
  products: any[];
  categories: any[];
  metalTypes: MetalType[];
  stoneOptions: StoneOption[];
  initial: BoutiqueInitial;
}) {
  // Les liens existants (?cat=, ?espece=, ?max=...) présélectionnent les filtres.
  const linkedCat = categories.find((c) => c._id === initial.cat);
  const linkedTab = linkedCat ? tabOf({ category: linkedCat }, categories) : null;
  const linkedStep = initial.max ? BUDGET_STEPS.findIndex((s) => s >= initial.max!) : -1;

  const [tab, setTab] = useState<Tab | "">(linkedTab || "");
  const [query, setQuery] = useState("");
  const [stone, setStone] = useState<string>(initial.espece || "");
  const [metalFilter, setMetalFilter] = useState(initial.metal?.startsWith("or") ? "or" : initial.metal?.startsWith("argent") ? "argent" : "");
  const [step, setStep] = useState(linkedStep >= 0 ? linkedStep : 0);
  const [panel, setPanel] = useState<"" | "stone">("");
  const [linked, setLinked] = useState(true);

  const words = fold(query).split(/\s+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/s$/, "") : w));

  const knownStones = stoneOptions.map((o) => o.key);

  // Au cran 0 et au dernier cran (50 000 DH), aucun plafond.
  const inBudget = (p: any) => step === 0 || step === LAST || effectivePrice(p).price <= BUDGET_STEPS[step];
  // Avec un budget, les catégories sans aucune pièce à ce prix disparaissent.
  const visibleTabs = step === 0 ? TABS : TABS.filter((t) => products.some((p) => inBudget(p) && tabOf(p, categories) === t.key));
  const activeTab = visibleTabs.some((t) => t.key === tab) ? tab : "";

  const filtered = products.filter((p) => {
    if (linked) {
      if (initial.genre && (p.gender || "homme") !== initial.genre) return false;
      if (initial.pierre && p.stone?.nature !== initial.pierre) return false;
      if (initial.promo && effectivePrice(p).discountPct == null) return false;
      if (initial.isNew && !p.isNew) return false;
      if (initial.min && effectivePrice(p).price < initial.min) return false;
      if (linkedCat && !linkedTab && p.category?._id !== linkedCat._id) return false;
    }
    if (activeTab && tabOf(p, categories) !== activeTab) return false;
    if (stone === OTHER) {
      const hasStone = p.jewelryType === "lot_pierres" || !!(p.stone?.type || p.stone?.nature);
      if (!hasStone || knownStones.includes(p.stone?.type)) return false;
    } else if (stone && p.stone?.type !== stone) return false;
    if (metalFilter && !String(p.metal || "").startsWith(metalFilter)) return false;
    if (!inBudget(p)) return false;
    if (words.length) {
      const text = fold(
        [
          p.name,
          p.shortDesc,
          p.category?.name,
          tabOf(p, categories),
          p.jewelryType === "lot_pierres" ? "pierre" : "",
          stoneOptions.find((o) => o.key === p.stone?.type)?.label || stoneLabel(p.stone),
          metalTag(p, metalTypes)?.label,
        ]
          .filter(Boolean)
          .join(" ")
      );
      if (!words.every((w) => text.includes(w))) return false;
    }
    return true;
  });

  const stoneName = stone === OTHER ? "Autres" : stoneOptions.find((o) => o.key === stone)?.label || stone;

  const amount = step === 0 ? "0 DH · tous les prix" : step === 1 ? "100 DH et moins" : `Jusqu'à ${BUDGET_STEPS[step].toLocaleString("fr-FR")} DH`;
  const hasLinked =
    linked && !!(initial.genre || initial.pierre || initial.promo || initial.isNew || initial.min || initial.bestseller || (linkedCat && !linkedTab));

  const filtering = hasLinked || !!(activeTab || stone || metalFilter || step || words.length);

  const reset = () => {
    setTab("");
    setQuery("");
    setStone("");
    setMetalFilter("");
    setStep(0);
    setPanel("");
    setLinked(false);
  };

  const pill =
    "h-11 w-full rounded-lg border border-[var(--primary)] bg-white text-[13px] font-medium uppercase tracking-widest";

  return (
    <>
      <div className="mx-auto max-w-3xl">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Rechercher un bijou ou une pierre"
          placeholder="Rechercher : bague, saphir, argent…"
          className="h-12 w-full rounded-full border border-[var(--primary)] bg-white px-5 text-[15px] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />

        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {visibleTabs.map((t) => {
            const on = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                aria-pressed={on}
                onClick={() => setTab(on ? "" : t.key)}
                className={`h-[52px] w-[calc((100%-12px)/3)] min-w-0 md:w-[calc((100%-24px)/5)] font-serif text-[length:clamp(13px,4.8vw,20px)] uppercase ring-1 ${
                  on ? "bg-[#046A38] text-white ring-[#046A38]" : "bg-[var(--muted)] ring-[var(--accent)]"
                }`}
                style={{ fontWeight: 700 }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <div className="flex items-baseline justify-between">
            <span className="font-serif text-2xl" style={{ fontWeight: 700 }}>
              Budget
            </span>
            <span className="font-semibold text-[#046A38]">{amount}</span>
          </div>
          <input
            type="range"
            min={0}
            max={LAST}
            step={1}
            value={step}
            onChange={(e) => setStep(Number(e.target.value))}
            aria-label="Budget maximum"
            aria-valuetext={amount}
            className="h-10 w-full accent-[#046A38]"
          />
          <div className="flex justify-between text-[11px] text-[var(--foreground)]/60">
            <span>0 DH</span>
            <span>50 000 DH</span>
          </div>
        </div>

        <div className="relative mt-2">
          <button
            type="button"
            className={`${pill} flex items-center justify-center gap-1.5`}
            aria-expanded={panel === "stone"}
            onClick={() => setPanel(panel === "stone" ? "" : "stone")}
          >
            {stone ? stoneName : "Pierre"}
            {(stone ? stoneOptions.filter((o) => o.key === stone) : stoneOptions.slice(0, 4)).map((o) => (
              <StoneIcon key={o.key} stoneKey={o.key} url={o.icon} size={18} />
            ))}
            ▾
          </button>

          {panel === "stone" && (
            <div className="absolute inset-x-0 top-full z-30 mt-2 grid max-h-80 grid-cols-2 gap-1.5 overflow-y-auto rounded-xl border border-[var(--accent)] bg-white p-2 shadow-xl">
              {[...stoneOptions, { key: OTHER, label: "Autres" } as StoneOption].map((o) => (
                <button
                  key={o.key}
                  type="button"
                  aria-pressed={stone === o.key}
                  onClick={() => {
                    setStone(stone === o.key ? "" : o.key);
                    setPanel("");
                  }}
                  className={`flex h-12 min-w-0 items-center gap-1.5 rounded-lg border px-1.5 text-[13px] ${
                    stone === o.key ? "border-[#046A38] bg-[#E3F0E9]" : "border-[var(--accent)] bg-[var(--muted)]"
                  }`}
                >
                  <StoneIcon stoneKey={o.key} url={o.icon} size={26} />
                  <span className="truncate">{o.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mx-auto mt-2.5 flex w-[168px] gap-1.5 rounded-lg border border-[var(--primary)] bg-white p-[3px]">
          {[
            { key: "or", label: "Or", dot: "#E8C46B" },
            { key: "argent", label: "Argent", dot: "#C9CDD2" },
          ].map((m) => {
            const on = metalFilter === m.key;
            return (
              <button
                key={m.key}
                type="button"
                aria-pressed={on}
                onClick={() => setMetalFilter(on ? "" : m.key)}
                className={`flex h-[26px] flex-1 items-center justify-center gap-[5px] rounded-[5px] font-serif text-[15px] uppercase ${
                  on ? "bg-[#046A38] text-white" : "text-[#1a1710]"
                }`}
                style={{ fontWeight: 700 }}
              >
                <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: m.dot }} />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-14 text-center">
          <p className="font-serif text-2xl">Aucune pièce disponible pour ce choix</p>
          <button type="button" onClick={reset} className="mx-auto mt-4 block h-11 w-full max-w-sm rounded-lg bg-[#F4A300] px-6 text-sm font-semibold">
            Voir tous les bijoux
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {filtered.map((p) => {
            const metal = metalTag(p, metalTypes);
            return (
              <article key={p._id} className="group relative flex flex-col overflow-hidden rounded-xl border border-[#E3F0E9] bg-white hover:shadow-lg">
                <ProductBadges product={p} />
                <Link href={`/produit/${p._id}`}>
                  <div className="aspect-square overflow-hidden bg-gradient-to-br from-[var(--accent)] to-white">
                    {p.imageUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={p.imageUrl} alt={p.name} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                    )}
                  </div>
                </Link>
                <div className="flex flex-1 flex-col p-2.5">
                  <ProductSecondaryBadge product={p} className="mb-1" />
                  <Link href={`/produit/${p._id}`}>
                    <h3 className="line-clamp-2 text-sm hover:text-[var(--primary)]">{p.name}</h3>
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-1">
                    <ProductPrice product={p} className="whitespace-nowrap font-serif text-base font-bold md:text-lg" />
                    <AddToCartButton product={p} />
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {metal && (
                      <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: metal.bg }}>
                        {metal.label}
                      </span>
                    )}
                    {p.stone?.certificate && (
                      <span className="inline-flex items-center gap-1 rounded border border-[#e0e3da] bg-[#f1f2ee] py-0.5 pl-1 pr-1.5 text-[11px] font-medium">
                        <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14">
                          <rect width="16" height="16" rx="3" fill="#046A38" />
                          <path d="M4 8.5l2.5 2.5L12 5.5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Certificat
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {filtering && filtered.length > 0 && (
        <p className="mt-6 text-center">
          <Link
            href="/catalogue"
            onClick={reset}
            className="inline-flex h-11 w-full max-w-sm items-center justify-center rounded-lg bg-[#F4A300] px-6 text-sm font-semibold"
          >
            Voir tous les bijoux
          </Link>
        </p>
      )}
    </>
  );
}
