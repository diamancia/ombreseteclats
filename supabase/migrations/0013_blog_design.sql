-- Articles du blog par blocs : mise en page, couleurs, signature et référencement.
-- Sans risque si exécuté plusieurs fois ; les articles existants ne changent pas.
alter table blog_posts add column if not exists design jsonb;
notify pgrst, 'reload schema';
-- Accès réservé au serveur du site (clé service_role), comme pour les autres tables.
alter table blog_posts enable row level security;
alter table blog_comments enable row level security;
