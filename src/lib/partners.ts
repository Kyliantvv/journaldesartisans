import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { remark } from 'remark'
import remarkGfm from 'remark-gfm'
import remarkHtml from 'remark-html'

/**
 * Rubrique « Partenaires » : paid placements for businesses useful to artisans.
 *
 * One Markdown file per partner in content/partenaires/. Files whose name starts
 * with « _ » (like _modele.md) are templates and are never published.
 *
 * While no real partner exists, the whole section stays out of the menus, the
 * sitemap and search results (noindex). It switches on by itself as soon as
 * the first real file is added.
 */

const PARTNERS_DIR = path.join(process.cwd(), 'content', 'partenaires')

/** rel value for every outbound link to a partner: required by Google for paid links. */
export const SPONSORED_REL = 'sponsored noopener'

/** Slugs taken by static pages of the section. */
const RESERVED_SLUGS = new Set(['comment-ca-marche'])

export const PARTNER_SECTORS = {
  fournisseurs: 'Fournisseurs et matériaux',
  outillage: 'Outillage et équipement',
  assurance: 'Assurance',
  banque: 'Banque et financement',
  logiciels: 'Logiciels et gestion',
  services: 'Services aux artisans',
} as const

export type PartnerSector = keyof typeof PARTNER_SECTORS

export function getSectorLabel(sector: string): string {
  return PARTNER_SECTORS[sector as PartnerSector] ?? 'Services aux artisans'
}

export type PartnerSummary = {
  slug: string
  name: string
  sector: string
  /** One or two sentences shown on the card. */
  excerpt: string
  /** Partner website. Always rendered with rel="sponsored noopener". */
  website: string
  /** Label of the main button, e.g. « Découvrir l'offre ». */
  ctaLabel?: string
  /** Path of a file under /public, e.g. /images/partenaires/acme.png. */
  logo?: string
  /** ISO date (YYYY-MM-DD). */
  publishedAt?: string
  /** ISO date after which the placement is no longer shown (end of contract). */
  until?: string
}

export type Partner = PartnerSummary & { html: string }

function isoDate(value: unknown): string | undefined {
  if (!value) return undefined
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value)
}

function readSlugs(): string[] {
  if (!fs.existsSync(PARTNERS_DIR)) return []
  return fs
    .readdirSync(PARTNERS_DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => f.replace(/\.md$/, ''))
    .filter((slug) => !RESERVED_SLUGS.has(slug))
}

function readPartner(slug: string): { summary: PartnerSummary; body: string } | null {
  if (slug.startsWith('_') || RESERVED_SLUGS.has(slug)) return null
  const full = path.join(PARTNERS_DIR, `${slug}.md`)
  if (!fs.existsSync(full)) return null
  const { data: d, content } = matter(fs.readFileSync(full, 'utf8'))
  if (!d.name || !d.website) return null
  const summary: PartnerSummary = {
    slug,
    name: String(d.name),
    sector: String(d.sector ?? 'services'),
    excerpt: String(d.excerpt ?? ''),
    website: String(d.website),
    ctaLabel: d.ctaLabel ? String(d.ctaLabel) : undefined,
    logo: d.logo ? String(d.logo) : undefined,
    publishedAt: isoDate(d.publishedAt),
    until: isoDate(d.until),
  }
  const today = new Date().toISOString().slice(0, 10)
  if (summary.until && summary.until < today) return null
  return { summary, body: content }
}

/** Every partner currently shown, newest first. Synchronous so the layout can use it. */
export function getAllPartners(): PartnerSummary[] {
  return readSlugs()
    .map((slug) => readPartner(slug)?.summary)
    .filter((p): p is PartnerSummary => Boolean(p))
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '') || a.name.localeCompare(b.name))
}

/** True once at least one real partner is online: drives menus, sitemap and indexing. */
export function hasPartners(): boolean {
  return getAllPartners().length > 0
}

/**
 * Every outbound link written in a partner page is a paid link too: force
 * rel="sponsored noopener" and a new tab, whatever the Markdown says.
 */
function sponsorLinks(html: string): string {
  return html.replace(/<a href="(https?:\/\/[^"]+)"([^>]*)>/g, (_, href: string, rest: string) => {
    const cleaned = rest.replace(/\s(rel|target)="[^"]*"/g, '')
    return `<a href="${href}"${cleaned} rel="${SPONSORED_REL}" target="_blank">`
  })
}

export async function getPartnerBySlug(slug: string): Promise<Partner | null> {
  const file = readPartner(slug)
  if (!file) return null
  const result = await remark().use(remarkGfm).use(remarkHtml).process(file.body)
  return { ...file.summary, html: sponsorLinks(result.toString()) }
}
