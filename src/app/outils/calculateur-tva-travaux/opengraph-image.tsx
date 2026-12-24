import { ogCard, OG_SIZE } from '@/lib/og/card'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'TVA travaux : 5,5 %, 10 % ou 20 % ?'

export default async function OpengraphImage() {
  return await ogCard({ label: 'Calculateur gratuit', title: 'TVA travaux : 5,5 %, 10 % ou 20 % ?' })
}
