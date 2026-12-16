import { ogCard, OG_SIZE } from '@/lib/og/card'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Journal des Artisans : aides, réglementation et gestion pour les artisans du bâtiment'

export default async function OpengraphImage() {
  return await ogCard({ title: 'Aides, réglementation, gestion : les réponses claires aux questions des artisans' })
}
