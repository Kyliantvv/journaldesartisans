import type { MetadataRoute } from 'next'
import { getAllPosts, getAllGuides, getAllArtisans, getAllCategories } from '@/lib/content'
import { SITE_URL as baseUrl } from '@/lib/site'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, guides, categories] = await Promise.all([
    getAllPosts(),
    getAllGuides(),
    getAllCategories(),
  ])
  const artisans = getAllArtisans()

  const regionMetiers = Array.from(
    new Set(artisans.map((a) => `${a.region}|${a.metier}`))
  ).map((key) => {
    const [region, metier] = key.split('|')
    return { region, metier }
  })

  return [
    { url: baseUrl, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/blog`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/guides`, changeFrequency: 'weekly', priority: 0.8 },
    ...(artisans.length > 0
      ? [{ url: `${baseUrl}/annuaire`, changeFrequency: 'weekly' as const, priority: 0.7 }]
      : []),
    { url: `${baseUrl}/a-propos`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/contact`, changeFrequency: 'yearly', priority: 0.3 },
    ...posts.map((p) => ({
      url: `${baseUrl}/blog/${p.slug}`,
      lastModified: p.publishedAt ? new Date(p.publishedAt) : undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...guides.map((g) => ({ url: `${baseUrl}/guides/${g.slug}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...categories.map((slug) => ({ url: `${baseUrl}/categorie/${slug}`, changeFrequency: 'weekly' as const, priority: 0.5 })),
    ...regionMetiers.map(({ region, metier }) => ({
      url: `${baseUrl}/annuaire/${encodeURIComponent(region)}/${encodeURIComponent(metier)}`,
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    })),
    ...artisans.map((a) => ({ url: `${baseUrl}/annuaire/fiche/${a.slug}`, changeFrequency: 'monthly' as const, priority: 0.5 })),
  ]
}
