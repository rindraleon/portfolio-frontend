# Portfolio Public — Front-Office (React 19 + Vite)

Site vitrine professionnel de **Rindra Léon** (`https://rindra-leon.vercel.app`), conçu en dépôt Git totalement indépendant avec **exactement la même architecture technique que `portfolio-back-office`** : **React 19**, **Vite**, **TypeScript**, **Tailwind CSS 4**, **`@base-ui/react`**, **React Router DOM v7**, **TanStack Query**, **Motion (`motion/react`)** et **Sonner**.

Toutes les données métier (profil, statistiques, projets vedettes, études de cas, compétences, technologies, expériences, formations/certifications, services, méthode, témoignages, clients, CV PDF et paramètres SEO) proviennent dynamiquement de l’API REST NestJS (`/api/v1`).

---

## Architecture (alignée sur `portfolio-back-office`)

```text
src/
├── api/http.ts                 # Client fetch unifié + ApiError
├── services/index.ts           # Services API typés (profile, projects, settings, contact...)
├── types/index.ts              # Modèles TypeScript métier
├── hooks/useSeo.ts             # SEO dynamique (<title>, meta, canonical, OG, Twitter, JSON-LD)
├── lib/utils.ts                # Helpers (cn, normalizeMediaUrl)
├── styles/index.css            # Design system sombre + accent vert émeraude (Tailwind CSS 4)
├── components/
│   ├── Layout/Layout.tsx       # Navigation sticky, mobile menu, skip-link, footer
│   ├── common/                 # MotionPrimitives, LoadingState, ProjectCard, ProjectsExplorer, Lightbox Base UI
│   └── sections/               # Hero, Compétences & Tech, Parcours, À propos & Services, Contact
└── pages/                      # HomePage, ProjectsPage, ProjectDetailPage, NotFoundPage
```

---

## Routes

| Route | Description |
| :--- | :--- |
| `/` | Accueil complet : Hero, Projets vedettes, Compétences & Technologies, Expériences & Formations/Certifications, À propos, Services, Méthode, Témoignages, Contact & CV |
| `/projets` | Catalogue complet des projets publiés avec filtres combinables (catégorie, technologie, recherche en temps réel) |
| `/projets/:slug` | Étude de cas complète : contexte, problématique, objectifs, architecture, technologies, fonctionnalités, galerie lightbox (`@base-ui/react`), résultats, liens GitHub/Démo/Docs |

---

## Installation & Démarrage

```bash
cp .env.example .env
npm install
npm run dev        # Serveur développement Vite sur http://0.0.0.0:3000 (proxy /api -> 127.0.0.1:4000)
npm run typecheck  # Vérification TypeScript stricte
npm run lint       # ESLint (0 erreur)
npm test           # Tests Vitest + Testing Library
npm run build      # Build production Vite (dist/)
```

Le build génère `dist/sitemap.xml` et `dist/robots.txt`. Pour inclure automatiquement les URL des études de cas publiées, configurez `SITEMAP_API_URL` (ou `VITE_API_BASE_URL`) avec l’URL HTTP(S) absolue de l’API publique; l’API doit être accessible pendant le build. Sans API publique accessible, seules les routes publiques statiques `/` et `/projets` sont inscrites au sitemap. `VITE_SITE_URL` doit correspondre au domaine canonique de production.

La barre de contact utilise l’adresse e-mail, le téléphone et LinkedIn du profil public. `VITE_WHATSAPP_NUMBER` permet de remplacer le numéro de profil et `VITE_FACEBOOK_URL` active Facebook uniquement si une page officielle est réellement configurée.

Le frontend reste une SPA Vite : les métadonnées des pages de projets sont définies côté client après le chargement de l’application. Google peut rendre le JavaScript, mais le rendu serveur/prérendu est nécessaire pour garantir des métadonnées initiales propres aux projets et un véritable statut HTTP 404 pour les slugs inexistants; la réécriture SPA actuelle renvoie l’application avec HTTP 200 pour ces routes.

### Déploiement Vercel / Docker
- **Vercel** (`https://rindra-leon.vercel.app`) : `vercel.json` inclus (rewrites SPA + headers de sécurité). Définir `VITE_API_BASE_URL=https://votre-api/api/v1` et `VITE_SITE_URL=https://rindra-leon.vercel.app`.
- **Docker** : `Dockerfile` multi-stage + `nginx.conf` SPA inclus.
