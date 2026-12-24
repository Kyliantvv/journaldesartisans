import { Clock, HandCoins, Percent, Radar, type LucideIcon } from 'lucide-react'

export type Outil = {
  /** Adresse : /outils/<slug>. */
  slug: string
  titre: string
  /** Une phrase : ce que l'artisan obtient. */
  description: string
  icon: LucideIcon
  /** Pastille au-dessus du titre, ex. « Calculateur », « Quiz », « Modèle ». */
  type: string
  couleur: { soft: string; text: string }
}

/**
 * Tous les outils du site. Pour en ajouter un : créer src/app/outils/<slug>/page.tsx,
 * puis une entrée ici. La page /outils et le sitemap se mettent à jour tout seuls.
 */
export const OUTILS: Outil[] = [
  {
    slug: 'calculateur-taux-horaire',
    titre: 'Calcule ton taux horaire',
    description: 'Tes heures vraiment facturables, tes charges, ta marge : le prix de l’heure sous lequel tu travailles à perte.',
    icon: Clock,
    type: 'Calculateur',
    couleur: { soft: '#dbeafe', text: '#1e40af' },
  },
  {
    slug: 'calculateur-acompte',
    titre: 'Prépare ton acompte et ton échéancier',
    description: 'Le montant de chaque paiement, la date à partir de laquelle tu peux encaisser et la phrase à mettre sur le devis.',
    icon: HandCoins,
    type: 'Calculateur',
    couleur: { soft: '#dcfce7', text: '#166534' },
  },
  {
    slug: 'calculateur-tva-travaux',
    titre: 'Trouve la bonne TVA pour tes travaux',
    description: '5,5 %, 10 % ou 20 % ? Le taux de chaque poste, le total du devis et la mention à faire signer au client.',
    icon: Percent,
    type: 'Calculateur',
    couleur: { soft: '#ffedd5', text: '#9a3412' },
  },
  {
    slug: 'es-tu-trouvable',
    titre: 'Quiz\u00a0: es-tu trouvable sur Google et dans les IA\u00a0?',
    description: '15 questions exigeantes, un score sur 100 et tes trois priorités.',
    icon: Radar,
    type: 'Quiz',
    couleur: { soft: '#f3e8ff', text: '#6b21a8' },
  },
]
