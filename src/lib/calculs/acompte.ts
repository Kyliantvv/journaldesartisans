import { ajouterJours, prochainJourOuvrable } from './dates.ts'
import { centimes } from './nombres.ts'

export type LieuSignature = 'client' | 'locaux' | 'distance'
export type TypeClient = 'particulier' | 'pro'

export type Etape = { libelle: string; pourcentage: number; montant: number }

const LIBELLES_INTERMEDIAIRES: Record<number, string[]> = {
  0: [],
  1: ['En cours de chantier'],
  2: ['Au début des travaux ou à la livraison du matériel', 'À une étape visible (ex. fin des cloisons)'],
  3: [
    'Au début des travaux ou à la livraison du matériel',
    'À une première étape visible',
    'À une deuxième étape visible',
  ],
}

/**
 * Découpe le total : acompte, paiements intermédiaires égaux, solde.
 * La dernière ligne absorbe les centimes, pour que la somme tombe toujours juste.
 */
export function calculerEcheancier({
  total,
  acompte,
  intermediaires,
  solde,
}: {
  total: number
  /** % à la commande. */
  acompte: number
  intermediaires: 0 | 1 | 2 | 3
  /** % à la réception ; ignoré sans paiement intermédiaire (le solde prend tout le reste). */
  solde: number
}): Etape[] | null {
  if (acompte < 0 || acompte > 100) return null
  if (intermediaires > 0 && (solde < 0 || acompte + solde >= 100)) return null

  const etapes: Etape[] = []
  const ajouter = (libelle: string, pourcentage: number) =>
    etapes.push({ libelle, pourcentage, montant: centimes((total * pourcentage) / 100) })

  if (acompte > 0) ajouter('Acompte à la commande', acompte)
  const part = intermediaires > 0 ? (100 - acompte - solde) / intermediaires : 0
  for (const libelle of LIBELLES_INTERMEDIAIRES[intermediaires]) ajouter(libelle, part)
  const reste = intermediaires > 0 ? solde : 100 - acompte
  if (reste > 0) ajouter('Solde à la réception', reste)

  const avantDernier = etapes.slice(0, -1).reduce((somme, etape) => somme + etape.montant, 0)
  etapes[etapes.length - 1].montant = centimes(total - avantDernier)
  return etapes
}

/** Part HT et TVA d'un montant TTC. */
export function detailTva(ttc: number, taux: number): { ht: number; tva: number } {
  const ht = centimes(ttc / (1 + taux / 100))
  return { ht, tva: centimes(ttc - ht) }
}

export type ReglesSignature = {
  /** Interdiction de tout paiement pendant 7 jours (Code de la consommation, art. L221-10). */
  attente7Jours: boolean
  /** Droit de rétractation de 14 jours (art. L221-18). */
  retractation14Jours: boolean
}

export function reglesSignature(client: TypeClient, lieu: LieuSignature, urgence: boolean): ReglesSignature {
  if (client === 'pro' || lieu === 'locaux' || urgence) return { attente7Jours: false, retractation14Jours: false }
  return { attente7Jours: lieu === 'client', retractation14Jours: true }
}

/** Le jour de la signature ne compte pas : signé un lundi, premier paiement le mardi de la semaine suivante. */
export function premierPaiement(signature: Date): Date {
  return ajouterJours(signature, 8)
}

/** Dernier jour pour se rétracter, reporté s'il tombe un samedi, un dimanche ou un jour férié (art. L221-19). */
export function finRetractation(signature: Date): Date {
  return prochainJourOuvrable(ajouterJours(signature, 14))
}
