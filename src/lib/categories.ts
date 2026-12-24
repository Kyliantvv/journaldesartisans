import {
  Banknote,
  FileText,
  Calculator,
  Megaphone,
  HardHat,
  Newspaper,
  type LucideIcon,
} from 'lucide-react'

type CategoryMeta = {
  /** Human label used in the H1, labels and breadcrumbs. */
  label: string
  /** SEO title, written to stand alone in ~60 characters. */
  seoTitle: string
  seoDescription: string
  icon: LucideIcon
  /** Rubrique colours: soft background, readable text, solid accent. */
  color: { soft: string; text: string; solid: string }
}

const CATEGORY_META: Record<string, CategoryMeta> = {
  'aides-financement': {
    label: 'Aides et financement',
    seoTitle: 'Aides et financement pour artisans : dispositifs 2027',
    seoDescription:
      "Subventions, crédits d'impôt, prêts et aides à l'embauche accessibles aux artisans : conditions, montants et démarches, vérifiés sur les sources officielles.",
    icon: Banknote,
    color: { soft: '#dcfce7', text: '#166534', solid: '#16a34a' },
  },
  reglementation: {
    label: 'Réglementation',
    seoTitle: 'Réglementation artisans : obligations et échéances',
    seoDescription:
      'Facturation électronique, label RGE, assurances, normes : les obligations qui concernent les artisans du bâtiment, expliquées simplement et datées.',
    icon: FileText,
    color: { soft: '#fee2e2', text: '#991b1b', solid: '#dc2626' },
  },
  gestion: {
    label: 'Gestion',
    seoTitle: 'Gestion pour artisans : devis, factures, outils, statut',
    seoDescription:
      "Devis, factures, trésorerie, logiciels, statut juridique : des conseils concrets pour gérer ton entreprise artisanale sans y passer tes soirées.",
    icon: Calculator,
    color: { soft: '#dbeafe', text: '#1e40af', solid: '#2563eb' },
  },
  visibilite: {
    label: 'Visibilité',
    seoTitle: 'Visibilité des artisans : Google, avis clients, IA',
    seoDescription:
      'Avis Google, fiche d’établissement, site internet, réseaux sociaux, réponses des IA : comment être trouvé par les clients près de chez toi.',
    icon: Megaphone,
    color: { soft: '#f3e8ff', text: '#6b21a8', solid: '#9333ea' },
  },
  metiers: {
    label: 'Métiers et chantiers',
    seoTitle: 'Métiers du bâtiment : recrutement et vie de chantier',
    seoDescription:
      'Recruter, organiser ses chantiers, faire face aux intempéries : des repères concrets pour les plombiers, électriciens, maçons, menuisiers et peintres.',
    icon: HardHat,
    color: { soft: '#ffedd5', text: '#9a3412', solid: '#ea580c' },
  },
}

/** Editorial order, used for the site-wide rubrique links. */
export const CATEGORY_SLUGS = [
  'aides-financement',
  'reglementation',
  'gestion',
  'visibilite',
  'metiers',
] as const

const FALLBACK_COLOR = { soft: '#f1f5f9', text: '#334155', solid: '#64748b' }

export function getCategoryMeta(slug: string): CategoryMeta {
  const fallbackLabel = slug.replace(/-/g, ' ')
  return (
    CATEGORY_META[slug] ?? {
      label: fallbackLabel,
      seoTitle: `${fallbackLabel} : conseils et actualités pour artisans`,
      seoDescription: `Tous les articles de la rubrique ${fallbackLabel} du Journal des Artisans.`,
      icon: Newspaper,
      color: FALLBACK_COLOR,
    }
  )
}

export function getCategoryLabel(slug: string): string {
  return getCategoryMeta(slug).label
}

export function getCategoryIcon(slug: string): LucideIcon {
  return getCategoryMeta(slug).icon
}

export function getCategoryColor(slug: string) {
  return getCategoryMeta(slug).color
}
