/** Arrondi au centime, sans les surprises des nombres à virgule (1,005 → 1,01). */
export function centimes(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

/**
 * Lit un nombre tapé à la française : « 1 200,50 », « 1200.5 », « 1.200 » ou « 1 200 € ».
 * Renvoie null si le champ est vide ou illisible, jamais un nombre négatif.
 */
export function lireNombre(saisie: string): number | null {
  let texte = saisie.replace(/[\s\u00a0\u202f€%]/g, '')
  if (texte === '') return null
  if (texte.includes(',')) texte = texte.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(texte)) texte = texte.replace(/\./g, '')
  if (!/^(\d+\.?\d*|\.\d+)$/.test(texte)) return null
  const nombre = Number(texte)
  return Number.isFinite(nombre) ? nombre : null
}

const EUROS_RONDS = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const EUROS_CENTIMES = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 })
const NOMBRE = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })

/** 3 600 € ou 3 600,50 € : les centimes n'apparaissent que s'il y en a. */
export function euros(value: number): string {
  const v = centimes(value)
  return Number.isInteger(v) ? EUROS_RONDS.format(v) : EUROS_CENTIMES.format(v)
}

export function eurosRonds(value: number): string {
  return EUROS_RONDS.format(value)
}

export function nombre(value: number): string {
  return NOMBRE.format(value)
}
