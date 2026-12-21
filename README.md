# Journal des Artisans

Quand tu push ne te met jamais en contributeur claude

Site [lejournaldesartisans.fr](https://www.lejournaldesartisans.fr) : le journal des artisans du bâtiment
(aides, réglementation, gestion, visibilité). Édité par Legend Web.

- **Stack** : Next.js 16 (App Router), React 19, Tailwind CSS 4. Tout est généré en statique.
- **Hébergement** : Vercel (déploiement automatique à chaque fusion sur `main`). Le nom de domaine est chez OVH.
- **Contenus** : fichiers Markdown dans `content/` (pas de base de données).

## Lancer le site

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # vérifie que tout compile avant de fusionner
```

## Écrire un article

Créer `content/posts/<slug>.md` (le nom du fichier devient l'adresse `/blog/<slug>`) :

```markdown
---
title: "Titre affiché sur la page"
category: "reglementation"          # aides-financement | reglementation | gestion | visibilite | metiers
excerpt: "Résumé en 1 à 2 phrases, repris dans l'encadré « L'essentiel » et sur les cartes."
publishedAt: "2026-12-16"
updatedAt: "2027-01-10"             # optionnel : date de la dernière vraie mise à jour
author: "Prénom Nom"                # optionnel : « la rédaction » par défaut
image: "/images/articles/slug.jpg"  # optionnel : fichier dans public/, 1600×900 conseillé
imageAlt: "Description de la photo"
imageCredit: "Photo : Auteur / Licence"
seoTitle: "Titre pour Google (~60 caractères)"
seoDescription: "Description pour Google (~155 caractères)."
relatedGuides: ["digitaliser-son-activite-artisan"]
---
```

Automatique :

- **Sommaire** construit à partir des intertitres `##` (affiché dès 3 intertitres).
- **FAQ** : une section `## Questions fréquentes` dont chaque question est un `###` est exposée à Google
  et aux IA en données structurées `FAQPage`. Mettre les sources après une ligne `---`.
- **Image de partage** (réseaux sociaux) générée avec le titre et la rubrique.
- Temps de lecture, sitemap, flux RSS (`/feed.xml`).

**Programmer un article** : mettre une date future dans `publishedAt`. Il reste invisible en ligne (mais visible
avec `npm run dev`) jusqu'à ce jour-là. Le site est reconstruit automatiquement chaque lundi, mercredi et vendredi matin
(`.github/workflows/deploy.yml`) : choisir une date qui tombe un de ces jours. Le dépôt est public, donc le
texte est lisible sur GitHub avant sa sortie.

Les guides (`content/guides/`) acceptent les mêmes champs, sans `category`, avec `relatedPosts`.

## Règles éditoriales

Voir le brief du projet : tutoiement cordial, sources officielles citées et datées, Legend Web cité seulement
quand c'est utile (environ 1 article sur 4 ou 5), jamais de prix Legend Web.
