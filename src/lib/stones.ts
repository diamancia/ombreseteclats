// Pierres — l'attribut existe déjà par produit (`product.stone`, saisi dans l'admin via
// ProductAttributesFields). Ce module en fait une dimension de navigation : un libellé
// public par nature, un filtre catalogue (`?pierre=`) et un résumé du stock réellement
// disponible, pour que la vitrine "Nos pierres naturelles" ne montre jamais du vide.

export type StoneNature = "naturelle" | "synthetique" | "diamant";

export const STONE_NATURES: StoneNature[] = ["naturelle", "synthetique", "diamant"];

export const STONE_NATURE_LABELS: Record<StoneNature, string> = {
  naturelle: "Pierre naturelle",
  synthetique: "Pierre synthétique",
  diamant: "Diamant",
};

export function isStoneNature(value?: string | null): value is StoneNature {
  return !!value && (STONE_NATURES as string[]).includes(value);
}

// Espèce de pierre (rubis, émeraude...) — dimension distincte de la nature ci-dessus,
// utilisée par la vitrine "Nos pierres naturelles" (icônes cliquables par espèce).
export type StoneType =
  | "rubis"
  | "emeraude"
  | "diamant"
  | "diamant_laboratoire"
  | "saphir"
  | "perle"
  | "corail"
  | "zircone"
  | "tanzanite"
  | "amethyste"
  | "citrine"
  | "agate"
  | "onyx"
  | "peridot"
  | "aventurine"
  | "aigue_marine"
  | "amazonite"
  | "calcedoine"
  | "opale"
  | "turquoise"
  | "alexandrite";

export const STONE_TYPES: StoneType[] = [
  "rubis",
  "emeraude",
  "diamant",
  "diamant_laboratoire",
  "saphir",
  "perle",
  "corail",
  "zircone",
  "tanzanite",
  "amethyste",
  "citrine",
  "agate",
  "onyx",
  "peridot",
  "aventurine",
  "aigue_marine",
  "amazonite",
  "calcedoine",
  "opale",
  "turquoise",
  "alexandrite",
];

export const STONE_TYPE_LABELS: Record<StoneType, string> = {
  rubis: "Rubis",
  emeraude: "Émeraude",
  diamant: "Diamant",
  diamant_laboratoire: "Diamant de laboratoire",
  saphir: "Saphir",
  perle: "Perle",
  corail: "Corail",
  zircone: "Zircone",
  tanzanite: "Tanzanite",
  amethyste: "Améthyste",
  citrine: "Citrine",
  agate: "Agate",
  onyx: "Onyx",
  peridot: "Péridot",
  aventurine: "Aventurine",
  aigue_marine: "Aigue-marine",
  amazonite: "Amazonite",
  calcedoine: "Calcédoine",
  opale: "Opale",
  turquoise: "Turquoise",
  alexandrite: "Alexandrite",
};

// Pierres proposées dans le filtre « Pierre » de la boutique — liste modifiable dans
// Paramètres > Pierres du filtre (nouvelles pierres et icônes sans toucher au code).
export type StoneOption = { key: string; label: string; icon?: string };

export const DEFAULT_STONE_OPTIONS: StoneOption[] = [
  { key: "perle", label: "Perle" },
  { key: "saphir", label: "Saphir" },
  { key: "rubis", label: "Rubis" },
  { key: "emeraude", label: "Émeraude" },
  { key: "diamant", label: "Diamant" },
  { key: "rosace", label: "Rosace" },
  { key: "tourmaline", label: "Tourmaline" },
];

export const stoneKey = (label: string) =>
  label.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

export function stoneLabel(stone?: any): string {
  const type: string | undefined = stone?.type;
  if (!type) return "";
  return isStoneType(type) ? STONE_TYPE_LABELS[type] : stone.typeLabel || type;
}

export function isStoneType(value?: string | null): value is StoneType {
  return !!value && (STONE_TYPES as string[]).includes(value);
}

// Description lisible d'une pierre pour l'affichage client ("Onyx, taille ovale · 1.2 ct").
export function describeStone(stone?: any): string {
  if (!stone) return "";
  const shape = stone.shape ? `taille ${stone.shape}` : null;
  const carats = stone.carats ? `${stone.carats} ct` : null;
  // Lot de pierres vendu au poids — poids + unité plutôt que des carats de pierre sertie.
  const weight = stone.weight ? `${stone.weight} ${stone.unit === "carat" ? "ct" : "g"}` : null;
  const nature: string | undefined = stone.nature;
  const type: string | undefined = stone.type;
  const head =
    stone.centralDescription?.trim() ||
    (type ? stoneLabel(stone) : null) ||
    (isStoneNature(nature) ? STONE_NATURE_LABELS[nature] : null);
  return [head, shape, carats, weight].filter(Boolean).join(" · ");
}

export function hasStone(product: any): boolean {
  const stone = product?.stone;
  return (
    !!stone &&
    (!!stone.nature || !!stone.type || !!stone.shape || !!stone.carats || !!stone.weight || !!stone.centralDescription)
  );
}

// Nombre de pièces disponibles par nature de pierre — alimente les puces de la vitrine.
export function countStonesByNature(products: any[]): { nature: StoneNature; label: string; count: number }[] {
  return STONE_NATURES.map((nature) => ({
    nature,
    label: STONE_NATURE_LABELS[nature],
    count: products.filter((p) => p.stone?.nature === nature).length,
  })).filter((entry) => entry.count > 0);
}
