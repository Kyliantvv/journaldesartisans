import { ogCard, OG_SIZE } from '@/lib/og/card'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Calcule ton taux horaire d’artisan'

export default async function OpengraphImage() {
  return await ogCard({ label: 'Calculateur gratuit', title: 'Calcule ton taux horaire d’artisan' })
}
