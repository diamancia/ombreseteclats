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
