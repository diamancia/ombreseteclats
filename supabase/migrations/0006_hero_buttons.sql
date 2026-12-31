-- Boutons sous le titre du Hero (accueil) — éditables depuis l'admin (ajout/suppression/
-- libellé/lien libres) au lieu d'être codés en dur ("Découvrir les collections",
-- "Pièce sur-mesure").
alter table settings add column if not exists hero_buttons jsonb not null default '[]';
