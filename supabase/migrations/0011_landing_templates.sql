-- Modèles de landing page (8 Mars, Fin d'année, Mariage, Pièce unique) + identifiants des traceurs.
-- Sans risque si exécuté plusieurs fois ; les pages et réglages existants ne changent pas.
alter table landing_pages add column if not exists template text;
alter table landing_pages add column if not exists content jsonb not null default '{}';
alter table settings add column if not exists marketing jsonb not null default '{}';
notify pgrst, 'reload schema';
