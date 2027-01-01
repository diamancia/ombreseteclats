-- Sépare le pourcentage Black Friday (campagne groupée, page Promotions) du pourcentage de
-- Réduction manuelle (fiche produit) : avant, les deux partageaient discount_pct, donc
-- retirer une campagne Black Friday («Retirer») écrasait aussi la réduction manuelle du
-- produit. Les deux réductions ne sont jamais cumulées à l'affichage (un seul badge, Black
-- Friday prioritaire — voir src/lib/pricing.ts), mais doivent rester des réglages indépendants.
alter table products add column if not exists blackfriday_pct integer not null default 0
  check (blackfriday_pct between 0 and 100);
