-- Pierres proposées dans le filtre de la boutique (ajoutables depuis Paramètres).
alter table settings add column if not exists stone_types jsonb not null default '[]';
