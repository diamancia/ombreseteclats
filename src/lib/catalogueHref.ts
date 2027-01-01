// Construction de l'URL /catalogue?... à partir des filtres actifs — partagée entre la page
// serveur (src/app/catalogue/page.tsx) et les composants client (MetalSlider, PriceRangeSlider)
// qui doivent pouvoir la reconstruire eux-mêmes : un Server Component ne peut pas passer une
// fonction en prop à un Client Component ("use client"), d'où l'extraction ici plutôt qu'une
// fonction locale au fichier de la page.
export type CatalogueParams = {
  cat?: string;
  genre?: string;
  metal?: string;
  pierre?: string;
  espece?: string;
  min?: number;
  max?: number;
  bestseller?: boolean;
  promo?: boolean;
  isNew?: boolean;
};

export function catalogueHref(params: CatalogueParams) {
  const qs = new URLSearchParams();
  if (params.cat) qs.set("cat", params.cat);
  if (params.genre) qs.set("genre", params.genre);
  if (params.metal) qs.set("metal", params.metal);
  if (params.pierre) qs.set("pierre", params.pierre);
  if (params.espece) qs.set("espece", params.espece);
  if (params.min !== undefined) qs.set("min", String(params.min));
  if (params.max !== undefined) qs.set("max", String(params.max));
  if (params.bestseller) qs.set("bestseller", "1");
  if (params.promo) qs.set("promo", "1");
  if (params.isNew) qs.set("new", "1");
  const s = qs.toString();
  return s ? `/catalogue?${s}` : "/catalogue";
}
