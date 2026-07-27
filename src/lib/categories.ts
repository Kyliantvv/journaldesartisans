import { Banknote, Laptop, HardHat, Megaphone, Newspaper, type LucideIcon } from 'lucide-react'

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  'aides-etat': Banknote,
  digitalisation: Laptop,
  reglementation: HardHat,
  marketing: Megaphone,
}

export function getCategoryIcon(category: string): LucideIcon {
  return CATEGORY_ICONS[category] ?? Newspaper
}

type CategoryMeta = {
  /** Human label used in the H1 and breadcrumbs. */
  label: string
  /** SEO title, written to stand alone in ~60 characters. */
  seoTitle: string
  seoDescription: string
}

const CATEGORY_META: Record<string, CategoryMeta> = {
  'aides-etat': {
    label: "Aides de l'État",
    seoTitle: "Aides de l'État pour artisans : dispositifs 2026",
    seoDescription:
      "Subventions, crédits d'impôt et dispositifs publics accessibles aux artisans : conditions d'éligibilité, montants et démarches à connaître en 2026.",
  },
  digitalisation: {
    label: 'Digitalisation',
    seoTitle: 'Digitalisation des artisans : outils et méthodes',
    seoDescription:
      "Site web, devis en ligne, avis clients, logiciels de gestion : nos articles pour digitaliser votre activité d'artisan sans y passer vos soirées.",
  },
  reglementation: {
    label: 'Réglementation',
    seoTitle: 'Réglementation artisans : obligations et échéances',
    seoDescription:
      'Label RGE, facturation électronique, normes du bâtiment : le point sur les obligations réglementaires qui concernent les artisans du bâtiment.',
  },
  marketing: {
    label: 'Marketing',
    seoTitle: 'Marketing local pour artisans : visibilité et avis',
    seoDescription:
      "Avis Google, référencement local, bouche-à-oreille numérique : nos conseils pour attirer plus de clients près de chez vous en tant qu'artisan.",
  },
}

/** Editorial order, used for the site-wide category links. */
export const CATEGORY_SLUGS = ['aides-etat', 'reglementation', 'digitalisation', 'marketing'] as const

export function getCategoryLabel(slug: string): string {
  return getCategoryMeta(slug).label
}

export function getCategoryMeta(slug: string): CategoryMeta {
  const fallbackLabel = slug.replace(/-/g, ' ')
  return (
    CATEGORY_META[slug] ?? {
      label: fallbackLabel,
      seoTitle: `${fallbackLabel} : conseils et actualités pour artisans`,
      seoDescription: `Tous les articles de la catégorie ${fallbackLabel} du Journal des Artisans : conseils pratiques et actualités pour les artisans français.`,
    }
  )
}
