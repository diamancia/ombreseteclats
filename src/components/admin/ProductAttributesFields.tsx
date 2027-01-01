"use client";
import { useEffect, useState } from "react";
import { MetalType, GoldColor } from "@/lib/metals";
import { STONE_TYPES as ALL_STONE_TYPES, STONE_TYPE_LABELS, DEFAULT_STONE_OPTIONS, type StoneOption } from "@/lib/stones";

export type StoneAttrs = {
  nature?: "naturelle" | "synthetique" | "diamant" | "";
  // Clé d'une pierre intégrée ou ajoutée dans Paramètres (libellé gardé dans typeLabel).
  type?: string;
  typeLabel?: string;
  shape?: string;
  carats?: number;
  centralDescription?: string;
  secondaryDescription?: string;
  // Lot de pierres vendu au poids — unité au choix selon la nature/qualité de la pierre.
  unit?: "gramme" | "carat" | "";
  weight?: number;
  // Pièce livrée avec certificat — affiché sous la carte en boutique.
  certificate?: boolean;
};

export type ProductAttrs = {
  jewelryType?: string;
  dimensionValue?: string;
  stone?: StoneAttrs | null;
  metal?: string;
  goldColor?: string;
  metalCustom?: string;
};

const JEWELRY_TYPES: { value: string; label: string }[] = [
  { value: "bague", label: "Bague" },
  { value: "bracelet", label: "Bracelet" },
  { value: "collier", label: "Collier" },
  { value: "gourmette_cheville", label: "Gourmette cheville" },
  { value: "boucle_oreille", label: "Boucle d'oreille" },
  { value: "ceinture_traditionnelle", label: "Ceinture traditionnelle" },
  { value: "broche", label: "Broche" },
  { value: "perles", label: "Perles" },
  { value: "cordon", label: "Cordon" },
  { value: "lot_pierres", label: "Lot de pierres" },
];

const DIMENSION_LABEL: Record<string, string> = {
  bague: "Taille (mm)",
  bracelet: "Tour de poignet (cm)",
  collier: "Tour de cou (cm)",
  gourmette_cheville: "Tour de cheville (cm)",
  ceinture_traditionnelle: "Tour de taille (cm)",
  perles: "Longueur du rang (cm)",
  cordon: "Longueur (cm)",
};

const STONE_NATURES: { value: StoneAttrs["nature"]; label: string }[] = [
  { value: "naturelle", label: "Naturelle" },
  { value: "synthetique", label: "Synthétique" },
  { value: "diamant", label: "Diamant" },
];

const BUILTIN_STONES = ALL_STONE_TYPES.map((t) => ({ value: t as string, label: STONE_TYPE_LABELS[t] }));

const STONE_SHAPES = [
  "rond",
  "ovale",
  "princesse",
  "coeur",
  "emeraude",
  "poire",
  "marquise",
  "coussin",
];

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? "bg-[var(--primary)] text-[var(--background)]"
          : "border border-gray-300 text-gray-600 hover:border-[var(--primary)]"
      }`}
    >
      {children}
    </button>
  );
}

export default function ProductAttributesFields({
  value,
  onChange,
  metalTypes = [],
  goldColors = [],
}: {
  value: ProductAttrs;
  onChange: (patch: Partial<ProductAttrs>) => void;
  metalTypes?: MetalType[];
  goldColors?: GoldColor[];
}) {
  const stone = value.stone || null;
  const [options, setOptions] = useState<StoneOption[]>(DEFAULT_STONE_OPTIONS);
  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((s) => s.stoneTypes?.length && setOptions(s.stoneTypes))
      .catch(() => {});
  }, []);
  const stoneTypes = [
    ...options.map((o) => ({ value: o.key, label: o.label })),
    ...BUILTIN_STONES.filter((b) => !options.some((o) => o.key === b.value)),
  ];
  const dimensionLabel = value.jewelryType ? DIMENSION_LABEL[value.jewelryType] : undefined;

  // Un objet qui ne porte que le certificat ne signifie pas "cette pièce a une pierre".
  const hasStoneSection = !!stone && !(Object.keys(stone).length === 1 && "certificate" in stone);

  function updateStone(patch: Partial<StoneAttrs>) {
    onChange({ stone: { ...(stone || {}), ...patch } });
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
          Type de bijou
        </label>
        <div className="flex flex-wrap gap-2">
          {JEWELRY_TYPES.map((t) => (
            <Chip
              key={t.value}
              active={value.jewelryType === t.value}
              onClick={() =>
                onChange({
                  jewelryType: t.value,
                  // Un lot de pierres EST la pierre — on active directement la section pierre.
                  stone: t.value === "lot_pierres" ? { nature: "", ...(stone || {}) } : stone,
                })
              }
            >
              {t.label}
            </Chip>
          ))}
        </div>
      </div>

      {metalTypes.length > 0 && (
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Métal</label>
          <div className="flex flex-wrap gap-2">
            {metalTypes.map((m) => (
              <Chip
                key={m.key}
                active={value.metal === m.key}
                onClick={() => onChange({ metal: m.key, goldColor: m.key.startsWith("or") ? value.goldColor : undefined })}
              >
                {m.label}
              </Chip>
            ))}
          </div>
          {!!value.metal?.startsWith("or") && goldColors.length > 0 && (
            <div className="mt-3 flex items-center gap-2">
              {goldColors.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  title={c.label}
                  aria-label={c.label}
                  onClick={() => onChange({ goldColor: c.key })}
                  className={`h-7 w-7 rounded-full ring-2 transition-transform ${
                    value.goldColor === c.key ? "scale-110 ring-[var(--primary)]" : "ring-transparent hover:ring-gray-300"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
          <input
            value={value.metalCustom || ""}
            onChange={(e) => onChange({ metalCustom: e.target.value })}
            placeholder="Précision libre (optionnel) — ex. Or 21 carats, Titane…"
            className="mt-3 w-full max-w-xs rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
        </div>
      )}

      {dimensionLabel && (
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
            {dimensionLabel}
          </label>
          <input
            value={value.dimensionValue || ""}
            onChange={(e) => onChange({ dimensionValue: e.target.value })}
            className="w-full max-w-[200px] rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
        </div>
      )}

      <div>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={!!stone?.certificate}
            onChange={(e) => {
              const { certificate: _old, ...rest } = stone || {};
              onChange({ stone: e.target.checked ? { ...rest, certificate: true } : Object.keys(rest).length ? rest : null });
            }}
          />
          <span className="text-sm">Pièce livrée avec certificat (bijou ou pierre)</span>
        </label>
      </div>

      <div>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={hasStoneSection}
            onChange={(e) =>
              onChange({
                stone: e.target.checked
                  ? { ...(stone || {}), nature: "" }
                  : stone?.certificate
                  ? { certificate: true }
                  : null,
              })
            }
          />
          <span className="text-sm">
            {value.jewelryType === "lot_pierres" ? "Ce lot est composé de pierre(s)" : "Cette pièce comporte une pierre"}
          </span>
        </label>
      </div>

      {stone && hasStoneSection && (
        <div className="space-y-4 rounded-xl border border-gray-200 p-4">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
              Nature de la pierre
            </label>
            <div className="flex flex-wrap gap-2">
              {STONE_NATURES.map((n) => (
                <Chip
                  key={n.value}
                  active={stone.nature === n.value}
                  onClick={() => updateStone({ nature: n.value })}
                >
                  {n.label}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
              Espèce de pierre (pour le filtre "Pierres naturelles")
            </label>
            <div className="flex flex-wrap gap-2">
              {stoneTypes.map((t) => (
                <Chip
                  key={t.value}
                  active={stone.type === t.value}
                  onClick={() => updateStone(stone.type === t.value ? { type: "", typeLabel: "" } : { type: t.value, typeLabel: t.label })}
                >
                  {t.label}
                </Chip>
              ))}
            </div>
          </div>

          {value.jewelryType === "lot_pierres" && (
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
                Vendu au poids — unité (selon qualité/nature de la pierre)
              </label>
              <div className="mb-3 flex flex-wrap gap-2">
                {(["gramme", "carat"] as const).map((u) => (
                  <Chip key={u} active={stone.unit === u} onClick={() => updateStone({ unit: u })}>
                    {u === "gramme" ? "Au gramme" : "Au carat"}
                  </Chip>
                ))}
              </div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
                Poids du lot ({stone.unit === "carat" ? "carats" : "grammes"})
              </label>
              <input
                type="number"
                step="0.01"
                value={stone.weight ?? ""}
                onChange={(e) => updateStone({ weight: parseFloat(e.target.value) || 0 })}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full max-w-[200px] rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
              Forme
            </label>
            <div className="flex flex-wrap gap-2">
              {STONE_SHAPES.map((s) => (
                <Chip key={s} active={stone.shape === s} onClick={() => updateStone({ shape: s })}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Chip>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
                Carats
              </label>
              <input
                type="number"
                step="0.01"
                value={stone.carats ?? ""}
                onChange={(e) => updateStone({ carats: parseFloat(e.target.value) || 0 })}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
              Pierre centrale
            </label>
            <input
              placeholder="ex. Diamant rond 0.50 ct"
              value={stone.centralDescription || ""}
              onChange={(e) => updateStone({ centralDescription: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
              Pierres secondaires
            </label>
            <input
              placeholder="ex. 6 diamants ronds 0.05 ct (pavage)"
              value={stone.secondaryDescription || ""}
              onChange={(e) => updateStone({ secondaryDescription: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
