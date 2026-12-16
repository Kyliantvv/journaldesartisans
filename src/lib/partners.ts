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

/**
 * Fictitious partners used only to preview the section on a local machine
 * (`npm run dev`). They are never read in production builds.
 */
const DEMO_DIR = path.join(PARTNERS_DIR, '_exemples')
export const SHOW_DEMO_PARTNERS = process.env.NODE_ENV === 'development'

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
  /** True for the local-only demo entries. */
  demo?: boolean
}

export type Partner = PartnerSummary & { html: string }

function isoDate(value: unknown): string | undefined {
  if (!value) return undefined
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value)
}

function listMarkdown(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => f.replace(/\.md$/, ''))
    .filter((slug) => !RESERVED_SLUGS.has(slug))
}

function readSlugs(): string[] {
  const real = listMarkdown(PARTNERS_DIR)
  if (!SHOW_DEMO_PARTNERS) return real
  return [...real, ...listMarkdown(DEMO_DIR).filter((s) => !real.includes(s))]
}

function partnerFile(slug: string): { full: string; demo: boolean } | null {
  const real = path.join(PARTNERS_DIR, `${slug}.md`)
  if (fs.existsSync(real)) return { full: real, demo: false }
  const demo = path.join(DEMO_DIR, `${slug}.md`)
  if (SHOW_DEMO_PARTNERS && fs.existsSync(demo)) return { full: demo, demo: true }
  return null
}

function readPartner(slug: string): { summary: PartnerSummary; body: string } | null {
  if (slug.startsWith('_') || RESERVED_SLUGS.has(slug)) return null
  const file = partnerFile(slug)
  if (!file) return null
  const { full } = file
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
    demo: file.demo,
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

/** Real partners only: drives sitemap and indexing, never affected by the local demo. */
export function getRealPartners(): PartnerSummary[] {
  return getAllPartners().filter((p) => !p.demo)
}

/** True when the section should appear in the menus: a real partner exists, or local preview. */
export function hasPartners(): boolean {
  return SHOW_DEMO_PARTNERS || getRealPartners().length > 0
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
