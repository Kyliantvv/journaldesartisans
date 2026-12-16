import { ogCard, OG_SIZE } from '@/lib/og/card'
import { getAllGuides, getGuideBySlug } from '@/lib/content'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Guide du Journal des Artisans'

export async function generateStaticParams() {
  const guides = await getAllGuides()
  return guides.map((guide) => ({ slug: guide.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const guide = await getGuideBySlug(slug)
  return ogCard({ label: 'Guide pas à pas', title: guide?.title ?? 'Journal des Artisans' })
}
