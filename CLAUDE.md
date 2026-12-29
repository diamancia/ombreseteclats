@AGENTS.md

# Ombre et Éclats

Boutique bijoux — Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4.

## Données
- Supabase (Postgres). Accès serveur uniquement via `src/lib/db/client.ts` (clé `service_role`,
  jamais exposée au client). Migrations dans `supabase/migrations/`.

## Auth
- Un seul superadmin (mot de passe seul, pas d'email) + utilisateurs secondaires créés par lui
  (`src/lib/auth.ts`, `src/app/api/auth/login/route.ts`). Pas de NextAuth/Clerk.

## Commandes
- `npm run dev` / `npm run build` / `npm run start`
- Déploiement : `docker-compose up` (service unique `app`, port 3000, variables d'env à fournir)

## Intégrations externes
Stripe, Anthropic (IA), Meta Graph API (FB/IG), Pinterest, Telegram Bot, Google Maps/Places.
Toutes leurs clés sont attendues en variables d'environnement (voir `.env.example`).
