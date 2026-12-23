import { ogCard, OG_SIZE } from '@/lib/og/card'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Mini-test du Journal des Artisans : es-tu trouvable sur Google et dans les IA ?'

export default async function OpengraphImage() {
  return await ogCard({ label: 'Mini-test', title: 'Artisan : es-tu trouvable sur Google et dans les IA ?' })
}
