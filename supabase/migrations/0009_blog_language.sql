-- Articles du blog en arabe (indépendants des articles français, pas des traductions liées).
alter table blog_posts add column if not exists language text not null default 'fr'
  check (language in ('fr', 'ar'));
