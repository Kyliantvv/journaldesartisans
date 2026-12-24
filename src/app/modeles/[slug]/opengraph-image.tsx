import { ogCard, OG_SIZE } from '@/lib/og/card'
import { getModele, MODELES } from '@/lib/modeles'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Modèle gratuit du Journal des Artisans'

export function generateStaticParams() {
  return MODELES.map((m) => ({ slug: m.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const modele = getModele((await params).slug)
  return ogCard({ label: 'Modèle gratuit', title: modele?.title ?? 'Journal des Artisans' })
}
