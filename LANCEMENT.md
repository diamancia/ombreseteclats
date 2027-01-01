# Lancer le site (Ombre et Éclats)

Ce projet se lance avec le **Node.js installé globalement sur la machine**
(`C:\Program Files\nodejs`), pas avec Laragon — Laragon fournit son propre Node, mais ce
n'est pas celui utilisé ici. Rien à configurer côté Laragon.

## Option 1 — Double-clic (le plus simple)

Double-cliquer sur **`start-dev.bat`** à la racine du projet. Il lance le serveur de dev
Next.js sur http://localhost:3000. Une fenêtre noire reste ouverte tant que le site tourne.

## Option 2 — Terminal

```bash
cd "C:\Users\LENOVO\Desktop\VIBE CODING\claude ai\SITEWEBS\ombre-et-eclats-main"
npm run dev
```

## Vérifier que ça tourne

- Site : http://localhost:3000
- Admin : http://localhost:3000/admin/login (identifiants dans `README.md`)

## Arrêter le serveur

Fermer la fenêtre ouverte par `start-dev.bat`, ou `Ctrl+C` dans le terminal si lancé en
ligne de commande.

## Si le port 3000 est déjà pris

Une erreur "Another next dev server is already running" ou "Port 3000 is in use" veut dire
qu'un serveur tourne déjà (par ex. lancé depuis VS Code). Pas besoin d'en relancer un
deuxième — ouvre juste http://localhost:3000. Pour l'arrêter si besoin :

```bash
taskkill /PID <PID indiqué dans le message d'erreur> /F
```

---

## Actions manuelles en attente (à faire par toi, pas automatisable depuis ce terminal)

### 1. Base de données Supabase — migrations SQL pas encore appliquées

Le CLI Supabase de cette session est connecté à un **autre compte/projet** que celui
d'Ombre et Éclats (confirmé : il ne voit pas le projet `ezcjbbadhdgbuvebgzts` utilisé par ce
site) — impossible d'appliquer des migrations depuis ici. À faire toi-même :

1. Va sur https://supabase.com/dashboard → ton projet → **SQL Editor**.
2. Colle et exécute ce bloc en une fois (boutons du Hero éditables, tables du blog avec
   rubrique/langue et réglages de la page blog, pourcentage Black Friday séparé de la
   Réduction manuelle — sans ça, les boutons "Découvrir les collections"/"Pièce sur-mesure"
   ne sont pas éditables depuis Paramètres, `/blog` + `/admin/blog` plantent, et retirer une
   campagne Black Friday depuis Promotions effacerait la Réduction manuelle du produit) :

```sql
alter table settings add column if not exists hero_buttons jsonb not null default '[]';
alter table settings add column if not exists blog_config jsonb not null default '{}';
alter table products add column if not exists blackfriday_pct integer not null default 0
  check (blackfriday_pct between 0 and 100);

create table if not exists blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text,
  content text not null default '',
  images jsonb not null default '[]',
  author text,
  category text,
  language text not null default 'fr' check (language in ('fr', 'ar')),
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists blog_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references blog_posts(id) on delete cascade,
  parent_id uuid references blog_comments(id) on delete cascade,
  author_name text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists blog_comments_post_id_idx on blog_comments(post_id);

create trigger blog_posts_set_updated_at before update on blog_posts
  for each row execute function set_updated_at();
```

3. Vérifie aussi que le bucket Supabase Storage `product-images` existe et est **public**
   (Dashboard → Storage) — sans lui, aucun upload de photo ne fonctionne (produits, blog,
   catégories...).

### 2. Mot de passe admin à changer (et ancien mot de passe à considérer compromis)

Le mot de passe `Admin1234!` a été affiché en clair dans `README.md` pendant un moment —
ce dépôt est public sur GitHub, donc **ce mot de passe doit être considéré comme connu** même
après sa suppression du fichier (il reste visible dans l'historique Git tant que l'historique
n'est pas réécrit, ce qui est une opération destructive que je ne ferai pas sans ta demande
explicite). Va dans `/admin/login` → Paramètres → change le mot de passe superadmin dès que
possible.

### 3. Variables d'environnement encore vides (`.env`)

Seules `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` et `JWT_SECRET` sont renseignées. Tout le
reste attend une valeur (voir `.env.example`, chaque bloc a ses instructions) :

| Variable | Sert à | Obligatoire avant mise en ligne ? |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL publique du site — utilisée pour les liens de partage, le sitemap, le `robots.txt` et les aperçus Open Graph (WhatsApp/Facebook) | **Oui**, dès que le nom de domaine est connu |
| `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_KEY` | Paiement carte — tu as dit ne faire que du **paiement à la livraison (COD)**, donc ces deux-là peuvent rester vides | Non |
| `GOOGLE_MAPS_API_KEY` | Carte sur la page Contact | Si tu veux la carte |
| `GOOGLE_PLACES_API_KEY` + `GOOGLE_PLACE_ID` | Section "Avis clients" (lecture seule, pas de risque de sécurité) | Si tu veux les avis Google |
| `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` | Notification Telegram à chaque commande/demande sur-mesure | Recommandé |
| `ANTHROPIC_API_KEY` | Génération de description produit par IA (admin) | Optionnel |
| `META_PAGE_ACCESS_TOKEN` / `META_PAGE_ID` / `META_IG_BUSINESS_ACCOUNT_ID` | Publication auto Facebook/Instagram | Optionnel |
| `PINTEREST_ACCESS_TOKEN` / `PINTEREST_BOARD_ID` | Partage Pinterest (admin) | Optionnel |

### 4. Hébergement — Vercel ou Hostinger ?

Tu as mentionné les deux. Ce projet est un serveur Next.js (App Router, pas un export
statique) : il lui faut un environnement qui exécute Node.js en continu, pas juste de
l'hébergement de fichiers statiques.

- **Vercel** : fonctionne nativement, zéro config. Connecte juste le repo GitHub
  `diamancia/ombreseteclats` sur vercel.com → "Import Project", renseigne les variables d'env
  ci-dessus dans Vercel → Project Settings → Environment Variables. Chaque push sur `main`
  redéploie automatiquement.
- **Hostinger** : fonctionne seulement si ton plan Hostinger propose du **hébergement VPS ou
  Cloud avec Node.js** (pas de l'hébergement mutualisé classique, qui ne sait exécuter que
  PHP). Si tu pars sur Hostinger, dis-le-moi et on regarde ensemble le type de plan exact —
  le `docker-compose.yml` déjà présent dans le repo est fait pour ce cas (un seul service
  `app`, port 3000).

### 5. Sécurité — ce qui a été durci aujourd'hui, et ce qui reste à surveiller

Fait automatiquement dans le code (voir commits) :
- En-têtes HTTP de sécurité (CSP, anti-clickjacking, anti-sniffing MIME, HSTS) sur tout le site.
- Anti-bruteforce sur la connexion admin (10 tentatives / 5 min par IP).
- Anti-spam sur les commentaires du blog (5 publications / 10 min par IP) — point d'attention
  que tu avais identifié toi-même comme risque.
- Upload de photo public (formulaire sur-mesure) : taille plafonnée à 8 Mo, type de fichier
  vérifié par extension whitelistée plutôt que par l'en-tête envoyé par le visiteur (évitait un
  risque de fichier déguisé).

Reste à ta charge une fois hébergé :
- Le mot de passe admin (point 2 ci-dessus).
- HTTPS : automatique sur Vercel ; à activer toi-même sur Hostinger (Let's Encrypt, souvent
  inclus dans le panneau d'hébergement).
- Le limiteur anti-bruteforce est en mémoire (par serveur) — largement suffisant pour ce
  volume de trafic, mais ce n'est pas un pare-feu dédié ; si un jour tu vois un pic d'attaques
  répétées, on pourra brancher un vrai service (Cloudflare gratuit devant le site, par exemple).

### 6. Performance & SEO — fait aujourd'hui

- Chargement différé (`loading="lazy"`) des images hors écran (grille boutique, galerie
  produit, liste du blog) : la page n'attend plus de charger des photos que le visiteur n'a
  pas encore fait défiler.
- Chaque fiche produit et chaque article de blog a maintenant son propre titre/description
  affichés dans Google et dans les aperçus de partage (WhatsApp, Facebook...), au lieu du même
  titre générique partout.
- Données structurées "Product" (schema.org) sur les fiches produit — permet à Google
  d'afficher le prix directement dans les résultats de recherche.
- `robots.txt` et `sitemap.xml` générés automatiquement (`/robots.txt`, `/sitemap.xml`),
  incluant tous les produits disponibles et articles publiés — à soumettre dans Google Search
  Console une fois le site en ligne avec son vrai nom de domaine.

### 7. Fonctionnalités prévues / limites connues

- **Blog — pas de photo placée au milieu d'un article.** Aujourd'hui, dans la fenêtre d'édition
  d'un article (`/admin/blog`), les photos ajoutées ("Ajouter des photos") ne peuvent être que :
  la 1ère en bannière tout en haut de l'article, les suivantes en galerie tout en bas, après
  tout le texte. Impossible d'insérer une photo au milieu du texte. Pour le permettre, il
  faudrait remplacer la zone de texte brute actuelle par un éditeur qui autorise d'insérer une
  image à un endroit précis du texte (ex. un éditeur de type "blocs", ou des marqueurs du genre
  `[[image:2]]` dans le texte que la page publique remplace par la photo correspondante à cet
  endroit). Pas fait pour l'instant — à construire quand tu en auras besoin.

Pistes plus lourdes, pas faites aujourd'hui (risque de casser des pages sans pouvoir tout
tester) :
- Passer les images en `next/image` (optimisation/redimensionnement automatique) au lieu de
  balises `<img>` brutes — gain réel mais demande de retoucher une vingtaine de fichiers.
- Remettre en cache (ISR) les pages actuellement en `force-dynamic` (accueil, boutique, fiche
  produit) — accélérerait les visites répétées, mais ce réglage a été mis volontairement pour
  que l'admin voie ses changements en direct ; à ne toucher qu'avec un vrai test de non-régression.
