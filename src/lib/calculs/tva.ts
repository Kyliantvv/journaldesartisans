import { centimes } from './nombres.ts'

export type Lieu = 'ancien' | 'recent' | 'neuf' | 'pro'
export type Zone = 'metropole' | 'dom'
export type Niveau = 'energie' | 'renovation' | 'normal'

/** Guadeloupe, Martinique et La Réunion ont leurs propres taux. */
export const TAUX: Record<Zone, Record<Niveau, number>> = {
  metropole: { energie: 5.5, renovation: 10, normal: 20 },
  dom: { energie: 2.1, renovation: 2.1, normal: 8.5 },
}

export type Travail = {
  id: string
  label: string
  niveau: Niveau
  /** Condition ou piège à connaître pour ce poste. */
  note?: string
  /** Lieux où le taux réduit reste possible en plus du logement de plus de 2 ans. */
  aussi?: Lieu[]
}

export const TRAVAUX: Travail[] = [
  // 5,5 %
  { id: 'isolation', label: 'Isolation (combles, murs, planchers, toiture)', niveau: 'energie', note: "L'isolant doit atteindre la résistance thermique exigée : par exemple R ≥ 7 en combles perdus, R ≥ 3,7 sur un mur. En dessous, c'est 10 %." },
  { id: 'fenetres', label: "Fenêtres et portes d'entrée performantes", niveau: 'energie', note: "Critères à vérifier sur la fiche produit : par exemple Uw ≤ 1,3 et Sw ≥ 0,3 pour une fenêtre, 1,7 au plus pour une porte d'entrée. Sinon, c'est 10 %." },
  { id: 'volets-isolants', label: 'Volets isolants', niveau: 'energie', note: "Résistance thermique additionnelle supérieure à 0,22. Des volets ordinaires sont à 10 %." },
  { id: 'pac', label: 'Pompe à chaleur air/eau ou géothermique', niveau: 'energie', note: "Sans appoint au gaz ou au fioul : une pompe à chaleur hybride avec chaudière est à 20 %." },
  { id: 'pac-air-air', label: 'Climatisation réversible fixe qui remplit les critères', niveau: 'energie', note: "À 5,5 % depuis le 18 juillet 2026, sous conditions de performance, de fluide et de pilotage à distance (arrêté du 13 juillet 2026). Sinon : 20 % sur l'appareil, 10 % sur la pose." },
  { id: 'bois', label: 'Poêle ou chaudière à bois', niveau: 'energie', note: "L'appareil doit remplir les critères de performance fixés par le Code général des impôts." },
  { id: 'chauffe-eau', label: 'Chauffe-eau solaire ou thermodynamique', niveau: 'energie', note: "L'appareil doit remplir les critères de performance fixés par le Code général des impôts." },
  { id: 'vmc', label: 'VMC double flux ou hygroréglable', niveau: 'energie', note: 'Une VMC simple flux classique, non hygroréglable, est à 10 %.' },
  { id: 'regulation', label: 'Régulation du chauffage, calorifugeage', niveau: 'energie' },
  { id: 'entretien-thpe', label: 'Entretien de chaudière à très haute performance énergétique', niveau: 'energie', note: "Entretien et réparation seulement. Remplacer la chaudière gaz ou fioul, c'est 20 %." },
  { id: 'solaire', label: "Panneaux solaires jusqu'à 9 kWc, en autoconsommation", niveau: 'energie', aussi: ['recent', 'neuf'], note: "Possible aussi en logement neuf. Il faut des panneaux conformes, un système qui pilote la consommation et un installateur qualifié. Vendus avec une batterie, l'ensemble passe à 20 %." },
  // 10 %
  { id: 'finitions', label: 'Peinture, sols, carrelage, plâtrerie', niveau: 'renovation' },
  { id: 'salle-de-bain', label: 'Rénovation de salle de bain, plomberie', niveau: 'renovation' },
  { id: 'cuisine', label: 'Cuisine complète posée, meubles fixés au bâti', niveau: 'renovation', note: "Hors électroménager. Poser seulement une partie de la cuisine, c'est 20 %." },
  { id: 'electricite', label: 'Électricité, mise aux normes', niveau: 'renovation' },
  { id: 'gros-oeuvre', label: 'Réparation de toiture, façade, maçonnerie', niveau: 'renovation', note: 'Tant que tu ne remets pas à neuf plus de la moitié du gros œuvre.' },
  { id: 'fermetures', label: 'Fenêtres, portes, volets classiques, portail, clôture', niveau: 'renovation' },
  { id: 'chauffage', label: 'Radiateurs, entretien ou réparation du chauffage', niveau: 'renovation', note: "Installer ou remplacer une chaudière gaz ou fioul, c'est 20 %." },
  { id: 'pose-clim', label: 'Pose de climatisation (sans la fourniture)', niveau: 'renovation' },
  { id: 'pose-seule', label: 'Pose de matériel acheté par le client', niveau: 'renovation', note: "Le client a déjà payé 20 % sur son matériel. Ta pose peut être à 5,5 % si l'équipement fait partie de la rénovation énergétique." },
  { id: 'urgence', label: "Dépannage d'urgence", niveau: 'renovation', aussi: ['recent'], note: "Le taux réduit reste possible même dans un logement de moins de 2 ans, si c'est une vraie urgence." },
  // 20 %
  { id: 'chaudiere', label: 'Chaudière gaz ou fioul (fourniture et pose)', niveau: 'normal', note: "À 20 % depuis le 1er mars 2025, main-d'œuvre comprise, même si elle accompagne d'autres travaux d'économie d'énergie." },
  { id: 'fourniture-clim', label: 'Climatisation classique (fourniture)', niveau: 'normal' },
  { id: 'electromenager', label: 'Électroménager, meubles non fixés', niveau: 'normal', note: 'Même encastré, un four ou un réfrigérateur reste à 20 %.' },
  { id: 'jardin', label: 'Espaces verts, jardin', niveau: 'normal' },
  { id: 'nettoyage', label: 'Nettoyage', niveau: 'normal' },
  { id: 'solaire-plus', label: 'Panneaux solaires de plus de 9 kWc', niveau: 'normal' },
]

const PAR_ID = new Map(TRAVAUX.map((t) => [t.id, t]))

export function getTravail(id: string): Travail {
  const travail = PAR_ID.get(id)
  if (!travail) throw new Error(`Travaux inconnus : ${id}`)
  return travail
}

/** Taux d'un poste selon le bâtiment. Hors logement de plus de 2 ans, c'est le taux normal sauf exception. */
export function niveauApplicable(travail: Travail, lieu: Lieu): Niveau {
  if (lieu === 'ancien' || travail.aussi?.includes(lieu)) return travail.niveau
  return 'normal'
}

export type Ligne = { travail: string; montant: number }
export type TotalTaux = { taux: number; ht: number; tva: number; ttc: number }

/** Regroupe les lignes par taux, comme sur une facture : la TVA se calcule sur le total de chaque taux. */
export function calculerTva({
  lignes,
  lieu,
  zone,
  saisie,
}: {
  lignes: Ligne[]
  lieu: Lieu
  zone: Zone
  saisie: 'ht' | 'ttc'
}): { parTaux: TotalTaux[]; ht: number; tva: number; ttc: number } {
  const sommes = new Map<number, number>()
  for (const ligne of lignes) {
    const taux = TAUX[zone][niveauApplicable(getTravail(ligne.travail), lieu)]
    sommes.set(taux, (sommes.get(taux) ?? 0) + ligne.montant)
  }
  const parTaux = [...sommes]
    .filter(([, somme]) => somme > 0)
    .sort(([a], [b]) => a - b)
    .map(([taux, brut]) => {
      const somme = centimes(brut)
      if (saisie === 'ttc') {
        const ht = centimes(somme / (1 + taux / 100))
        return { taux, ht, tva: centimes(somme - ht), ttc: somme }
      }
      const tva = centimes((somme * taux) / 100)
      return { taux, ht: somme, tva, ttc: centimes(somme + tva) }
    })
  const total = (cle: 'ht' | 'tva' | 'ttc') => centimes(parTaux.reduce((s, t) => s + t[cle], 0))
  return { parTaux, ht: total('ht'), tva: total('tva'), ttc: total('ttc') }
}

/**
 * Mention que le client signe sur le devis. La rédaction est libre si elle reprend
 * ces éléments (BOI-LETTRE-000280). Null quand aucun poste ne la demande.
 */
export function mentionClient(lignes: Ligne[], lieu: Lieu): string | null {
  if (lieu !== 'ancien') return null
  // Les panneaux solaires ont leurs propres conditions, sans ancienneté du logement.
  const niveaux = lignes
    .filter((l) => l.montant > 0 && l.travail !== 'solaire')
    .map((l) => niveauApplicable(getTravail(l.travail), lieu))
  const energie = niveaux.includes('energie')
  if (!energie && !niveaux.includes('renovation')) return null
  return (
    "Je soussigné(e) [nom, prénom], client, certifie que les travaux à taux réduit de ce devis portent sur des locaux à usage d'habitation achevés depuis plus de deux ans, qu'ils ne concourent pas, sur une période de deux ans au plus, à la production d'un immeuble neuf, et qu'ils n'augmentent pas la surface de plancher des locaux existants de plus de 10 %." +
    (energie ? ' Je certifie aussi que les travaux facturés au taux le plus réduit ont la nature de travaux de rénovation énergétique.' : '') +
    ' Date et signature :'
  )
}
