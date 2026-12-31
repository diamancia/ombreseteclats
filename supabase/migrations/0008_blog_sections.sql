-- Page Blog : rubrique de chaque article et réglages de la page (histoires, carreaux, animation).
alter table blog_posts add column if not exists category text;
alter table settings add column if not exists blog_config jsonb not null default '{}';
