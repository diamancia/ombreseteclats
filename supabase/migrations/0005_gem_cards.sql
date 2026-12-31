-- Cartes éditoriales de la vitrine "Diamants & Pierres Naturelles" (accueil, au-dessus des
-- avis) : sous-catégories de la famille "Pierres naturelles", éditables depuis l'admin au lieu
-- d'être codées en dur dans GemstoneShowcase.tsx.
alter table settings add column if not exists gem_cards jsonb not null default '[]';
