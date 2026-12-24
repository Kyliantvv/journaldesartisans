/**
 * Dates au format AAAA-MM-JJ, calculées en UTC pour qu'un changement d'heure
 * ne décale jamais le résultat d'un jour.
 */

const JOUR_MS = 86_400_000

export function lireDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
  const date = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(date.getTime()) || versIso(date) !== iso ? null : date
}

export function versIso(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function ajouterJours(date: Date, jours: number): Date {
  return new Date(date.getTime() + jours * JOUR_MS)
}

export function dateLongue(date: Date): string {
  const texte = date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  return texte.replace(/\b1 (?=\p{L})/u, '1er ')
}

/** Dimanche de Pâques (algorithme de Meeus, calendrier grégorien). */
function paques(annee: number): Date {
  const a = annee % 19
  const b = Math.floor(annee / 100)
  const c = annee % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mois = Math.floor((h + l - 7 * m + 114) / 31)
  const jour = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(Date.UTC(annee, mois - 1, jour))
}

/** Les 11 jours fériés nationaux (Code du travail, art. L3133-1). */
export function joursFeries(annee: number): Set<string> {
  const p = paques(annee)
  const fixes = ['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25']
  return new Set([
    ...fixes.map((jour) => `${annee}-${jour}`),
    ...[1, 39, 50].map((decalage) => versIso(ajouterJours(p, decalage))),
  ])
}

function estChome(date: Date): boolean {
  const jour = date.getUTCDay()
  return jour === 0 || jour === 6 || joursFeries(date.getUTCFullYear()).has(versIso(date))
}

/** Reporte un samedi, un dimanche ou un jour férié au premier jour ouvrable suivant. */
export function prochainJourOuvrable(date: Date): Date {
  let d = date
  while (estChome(d)) d = ajouterJours(d, 1)
  return d
}
