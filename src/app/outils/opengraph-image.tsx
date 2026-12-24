import { ogCard, OG_SIZE } from '@/lib/og/card'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Outils gratuits pour artisans du Journal des Artisans'

export default async function OpengraphImage() {
  return await ogCard({ label: 'Outils gratuits', title: 'Taux horaire, acompte, TVA : les calculateurs des artisans' })
}
