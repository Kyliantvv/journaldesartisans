/**
 * Taux horaire d'un artisan : même méthode que l'article
 * « Taux horaire : comment calculer le tien sans travailler à perte ».
 */

export type Statut = 'reel' | 'micro'

/** Repères du régime micro pour une prestation artisanale (BIC), 2026 et 2027. */
export const MICRO = {
  /** Cotisations sociales (21,2 %) + contribution à la formation des artisans (0,3 %). */
  tauxCotisations: 21.5,
  plafondServices: 83_600,
  franchiseTva: 37_500,
  franchiseTvaMajoree: 41_250,
} as const

export type EntreeTauxHoraire = {
  statut: Statut
  semaines: number
  heuresParSemaine: number
  /** Heures travaillées mais non payées par un client, sur un an. */
  heuresNonFacturees: number
  remunerationMensuelle: number
  /** Dépenses annuelles de l'entreprise, hors rémunération, cotisations et matériaux revendus. */
  depenses: number
  /** Au réel ou en société : cotisations sociales de l'année, en euros. */
  cotisations: number
  /** En micro-entreprise : cotisations en % de ce qui est encaissé. */
  tauxCotisationsMicro: number
  /** Marge en % du prix de vente. */
  marge: number
}

export type ResultatTauxHoraire = {
  heuresTravaillees: number
  heuresFacturables: number
  /** Ce qu'il faut encaisser sur l'année pour tout couvrir, sans marge. */
  coutAnnuel: number
  cotisationsAnnuelles: number
  prixPlancher: number
  /** Taux avec la marge, arrondi à l'euro supérieur : c'est celui qu'on annonce. */
  tauxConseille: number
  /** Le même coût divisé par toutes les heures travaillées : l'erreur classique. */
  tauxPiege: number
  chiffreAffaires: number
}

export type ErreurTauxHoraire = 'heures' | 'marge'

export function calculerTauxHoraire(
  e: EntreeTauxHoraire
): { ok: true; resultat: ResultatTauxHoraire } | { ok: false; erreur: ErreurTauxHoraire } {
  const heuresTravaillees = e.semaines * e.heuresParSemaine
  const heuresFacturables = heuresTravaillees - e.heuresNonFacturees
  if (heuresFacturables <= 0) return { ok: false, erreur: 'heures' }

  const marge = e.marge / 100
  const base = e.remunerationMensuelle * 12 + e.depenses
  // En micro, les cotisations se calculent sur le chiffre d'affaires, donc aussi sur la marge.
  const partCotisations = e.statut === 'micro' ? e.tauxCotisationsMicro / 100 : 0
  if (1 - partCotisations - marge <= 0) return { ok: false, erreur: 'marge' }

  const coutAnnuel = e.statut === 'micro' ? base / (1 - partCotisations) : base + e.cotisations
  const numerateur = e.statut === 'micro' ? base : coutAnnuel
  const tauxExact = numerateur / (1 - partCotisations - marge) / heuresFacturables
  // L'arrondi au centième évite qu'un 50,0000001 passe à 51.
  const tauxConseille = Math.ceil(Math.round(tauxExact * 100) / 100)

  return {
    ok: true,
    resultat: {
      heuresTravaillees,
      heuresFacturables,
      coutAnnuel,
      cotisationsAnnuelles: coutAnnuel - base,
      prixPlancher: coutAnnuel / heuresFacturables,
      tauxConseille,
      tauxPiege: coutAnnuel / heuresTravaillees,
      chiffreAffaires: tauxConseille * heuresFacturables,
    },
  }
}
