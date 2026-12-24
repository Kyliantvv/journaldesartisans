import type { Metadata } from 'next'
import { SITE_NAME } from './site'

/**
 * Next.js replaces the whole `openGraph` object of the root layout as soon as a
 * page sets its own, so the shared fields have to be repeated on each page.
 */
export const OPEN_GRAPH_BASE = { locale: 'fr_FR', siteName: SITE_NAME } as const

/** Share preview (Facebook, WhatsApp, LinkedIn, X) of a page that uses the default site image. */
export function shareMetadata({
  path,
  title,
  description,
}: {
  path: string
  title: string
  description: string
}): Pick<Metadata, 'openGraph' | 'twitter'> {
  const images = ['/opengraph-image']
  return {
    openGraph: { ...OPEN_GRAPH_BASE, type: 'website', url: path, title, description, images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}
