import type { MetadataRoute } from 'next'
import { getAllPosts, getAllGuides, getAllArtisans, getAllCategories } from '@/lib/content'
import { SITE_URL as baseUrl } from '@/lib/site'
import { MODELES, MODELES_CHECKED_AT, MODELES_PATH } from '@/lib/modeles'
import { getRealPartners } from '@/lib/partners'
import { OUTILS } from '@/lib/outils'

function lastModified(updatedAt?: string, publishedAt?: string) {
  const value = updatedAt ?? publishedAt
  return value ? new Date(value) : undefined
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, guides, categories] = await Promise.all([
    getAllPosts(),
    getAllGuides(),
    getAllCategories(),
  ])
  const artisans = getAllArtisans()
  // The Partenaires section stays out of the sitemap until a first real partner exists.
  const partners = getRealPartners()
  const latest = posts[0] ? lastModified(posts[0].updatedAt, posts[0].publishedAt) : undefined

  const regionMetiers = Array.from(new Set(artisans.map((a) => `${a.region}|${a.metier}`))).map((key) => {
    const [region, metier] = key.split('|')
    return { region, metier }
  })

  return [
    { url: baseUrl, lastModified: latest, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/blog`, lastModified: latest, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/guides`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/outils`, changeFrequency: 'monthly', priority: 0.8 },
    ...OUTILS.map((outil) => ({
      url: `${baseUrl}/outils/${outil.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...(artisans.length > 0
      ? [{ url: `${baseUrl}/annuaire`, changeFrequency: 'weekly' as const, priority: 0.7 }]
      : []),
    ...[MODELES_PATH, ...MODELES.map((m) => `${MODELES_PATH}/${m.slug}`)].map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date(MODELES_CHECKED_AT),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    { url: `${baseUrl}/a-propos`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/contact`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/mentions-legales`, changeFrequency: 'yearly', priority: 0.1 },
    { url: `${baseUrl}/confidentialite`, changeFrequency: 'yearly', priority: 0.1 },
    ...posts.map((p) => ({
      url: `${baseUrl}/blog/${p.slug}`,
      lastModified: lastModified(p.updatedAt, p.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...guides.map((g) => ({
      url: `${baseUrl}/guides/${g.slug}`,
      lastModified: lastModified(g.updatedAt, g.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    // Only rubriques that have articles: empty ones are noindex.
    ...categories.map((slug) => ({
      url: `${baseUrl}/categorie/${slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
    ...regionMetiers.map(({ region, metier }) => ({
      url: `${baseUrl}/annuaire/${encodeURIComponent(region)}/${encodeURIComponent(metier)}`,
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    })),
    ...artisans.map((a) => ({ url: `${baseUrl}/annuaire/fiche/${a.slug}`, changeFrequency: 'monthly' as const, priority: 0.5 })),
    ...(partners.length > 0
      ? [
          { url: `${baseUrl}/partenaires`, changeFrequency: 'monthly' as const, priority: 0.3 },
          { url: `${baseUrl}/partenaires/comment-ca-marche`, changeFrequency: 'yearly' as const, priority: 0.1 },
          ...partners.map((p) => ({
            url: `${baseUrl}/partenaires/${p.slug}`,
            changeFrequency: 'monthly' as const,
            priority: 0.3,
          })),
        ]
      : []),
  ]
}
