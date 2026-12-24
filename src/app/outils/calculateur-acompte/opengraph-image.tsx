import { ogCard, OG_SIZE } from '@/lib/og/card'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Calcule ton acompte et ton échéancier'

export default async function OpengraphImage() {
  return await ogCard({ label: 'Calculateur gratuit', title: 'Calcule ton acompte et ton échéancier' })
}
