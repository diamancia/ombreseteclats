// Calcul du prix réellement affiché/facturé pour un produit — pure, sans dépendance serveur,
// donc importable aussi bien depuis des Server Components que des composants client
// (AddToCartButton, ProductOrderForm) et la route de paiement (api/checkout).

export type PricedProduct = {
  basePrice: number;
  isPromo?: boolean;
  discountPct?: number;
  isBlackFriday?: boolean;
  blackFridayPct?: number;
  promoEndsAt?: string | null;
};

export type PriceResult = {
  price: number;
  originalPrice: number | null;
  discountPct: number | null;
  isBlackFriday: boolean;
};

// Deux réglages totalement indépendants (champs distincts en base), jamais cumulés à
// l'affichage : Black Friday (campagne groupée depuis la page Promotions, son propre
// pourcentage) prioritaire tant que son compte à rebours n'est pas dépassé, sinon la
// réduction manuelle de la fiche produit (isPromo/discountPct) si elle est cochée.
export function effectivePrice(product: PricedProduct): PriceResult {
  const blackFridayActive =
    !!product.isBlackFriday && (!product.promoEndsAt || new Date(product.promoEndsAt) > new Date());
  if (blackFridayActive && (product.blackFridayPct || 0) > 0) {
    const pct = product.blackFridayPct!;
    const price = Math.round(product.basePrice * (1 - pct / 100) * 100) / 100;
    return { price, originalPrice: product.basePrice, discountPct: pct, isBlackFriday: true };
  }
  if (product.isPromo && (product.discountPct || 0) > 0) {
    const pct = product.discountPct!;
    const price = Math.round(product.basePrice * (1 - pct / 100) * 100) / 100;
    return { price, originalPrice: product.basePrice, discountPct: pct, isBlackFriday: false };
  }
  return { price: product.basePrice, originalPrice: null, discountPct: null, isBlackFriday: false };
}
