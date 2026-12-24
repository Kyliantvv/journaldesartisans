import type { FaqItem } from './content'
import { SITE_NAME, SITE_URL } from './site'

export const PUBLISHER = {
  '@type': 'Organization',
  name: 'Legend Web',
  url: 'https://legendweb.fr',
} as const

export function articleJsonLd({
  path,
  title,
  description,
  publishedAt,
  updatedAt,
  author,
  image,
  section,
}: {
  path: string
  title: string
  description?: string
  publishedAt?: string
  updatedAt?: string
  author?: string
  image?: string
  section?: string
}) {
  const url = `${SITE_URL}${path}`
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    url,
    mainEntityOfPage: url,
    inLanguage: 'fr-FR',
    ...(publishedAt && { datePublished: publishedAt }),
    ...((updatedAt ?? publishedAt) && { dateModified: updatedAt ?? publishedAt }),
    ...(section && { articleSection: section }),
    image: image ? `${SITE_URL}${image}` : `${url}/opengraph-image`,
    author: author
      ? { '@type': 'Person', name: author }
      : { '@type': 'Organization', name: `La rédaction du ${SITE_NAME}`, url: `${SITE_URL}/a-propos` },
    publisher: PUBLISHER,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
  }
}

export function faqJsonLd(faq: FaqItem[]) {
  if (faq.length === 0) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }
}
