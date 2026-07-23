import type { MetadataRoute } from 'next'
import { getAllPosts, getAllGuides, getAllArtisans } from '@/lib/content'

const baseUrl = 'https://journaldesartisans.fr'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, guides] = await Promise.all([getAllPosts(), getAllGuides()])
  const artisans = getAllArtisans()

  return [
    { url: baseUrl, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/blog`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/guides`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/annuaire`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/a-propos`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/contact`, changeFrequency: 'yearly', priority: 0.3 },
    ...posts.map((p) => ({ url: `${baseUrl}/blog/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...guides.map((g) => ({ url: `${baseUrl}/guides/${g.slug}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...artisans.map((a) => ({ url: `${baseUrl}/annuaire/fiche/${a.slug}`, changeFrequency: 'monthly' as const, priority: 0.5 })),
  ]
}
