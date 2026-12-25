# Teranga ERP

Application ERP responsive en français pour une PME sénégalaise. Teranga centralise le tableau de bord, les ventes, les achats, les clients, les fournisseurs, le stock, les employés, les dépenses, les rapports et les paramètres.

## Fonctionnalités

- Tableau de bord avec indicateurs calculés, graphiques de ventes, dépenses et alertes de stock.
- Factures multi-lignes avec client, échéance, TVA (18 % par défaut) et totaux automatiques.
- Commandes fournisseurs multi-lignes avec dates de livraison et statuts.
- CRUD complet pour les clients, fournisseurs, produits, employés et dépenses.
- Recherche globale (`Ctrl/⌘ + K` ou `/`), filtres, notifications et exports CSV/JSON.
- Mode démonstration avec persistance locale dans le navigateur.
- Authentification et persistance cloud via Supabase, avec Row Level Security par utilisateur.
- Interface responsive, pages 404/erreur et configuration de sécurité Vercel.

## Stack

- Next.js 16 (App Router), React 19 et TypeScript
- Tailwind CSS et Lucide React
- Supabase Auth + PostgreSQL
- Vercel

## Démarrage local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Ouvrez `http://localhost:3000`. Sans variables Supabase, l’application fonctionne en mode démonstration.

### Variables d’environnement

Copiez les valeurs dans `.env.local` pour le développement local :

```bash
NEXT_PUBLIC_SUPABASE_URL=https://VOTRE_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=votre_cle_publishable
NEXT_PUBLIC_REQUIRE_AUTH=false
```

`NEXT_PUBLIC_REQUIRE_AUTH=true` redirige les visiteurs non authentifiés vers `/login`. La clé `publishable` est publique par conception ; ne jamais utiliser la clé `secret` ou `service_role` dans le code client.

## Base Supabase

Le schéma versionné se trouve dans [`supabase/schema.sql`](supabase/schema.sql). Il crée les tables `clients`, `suppliers`, `products`, `employees`, `invoices`, `purchases` et `expenses`.

Chaque table possède une colonne `user_id` avec `default auth.uid()`, des politiques RLS pour `SELECT`, `INSERT`, `UPDATE` et `DELETE`, et aucun accès public `anon`. Les données d’un utilisateur ne sont donc pas visibles par un autre utilisateur.

Pour appliquer le schéma sur un nouveau projet Supabase, utilisez le SQL du fichier dans l’éditeur SQL ou une migration Supabase CLI.

## Vérifications

```bash
npm run typecheck
npm run build
```

Le build de production est également exécuté automatiquement par Vercel.

## Déploiement Vercel

1. Poussez le code sur GitHub.
2. Créez un projet Vercel à partir du dépôt.
3. Framework : `nextjs` ; commande d’installation : `npm install` ; commande de build : `npm run build`.
4. Ajoutez les deux variables Supabase publiques dans **Settings → Environment Variables** pour Production et Preview.
5. Redéployez le projet.

Le fichier [`vercel.json`](vercel.json) contient déjà les commandes et les en-têtes de sécurité essentiels.
