import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { remark } from 'remark'
import remarkGfm from 'remark-gfm'
import remarkHtml from 'remark-html'
import { frenchSpacing, frenchSpacingHtml } from './format'

const CONTENT_DIR = path.join(process.cwd(), 'content')

async function markdownToHtml(markdown: string): Promise<string> {
  const result = await remark().use(remarkGfm).use(remarkHtml).process(markdown)
  return result.toString()
}

export type TocItem = { id: string; text: string }
export type FaqItem = { question: string; answer: string }

function stripTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
}

/**
 * Gives every h2 an anchor id (for the table of contents) and pulls the
 * question/answer pairs out of a « Questions fréquentes » section, so the page
 * can expose them as FAQPage structured data without extra front matter.
 */
function enrichHtml(raw: string): { html: string; toc: TocItem[]; faq: FaqItem[] } {
  const toc: TocItem[] = []
  const used = new Set<string>()
  // Wide tables scroll inside their own box on phones instead of stretching the page.
  const withTables = raw
    .replace(/<table>/g, '<div class="table-scroll" role="group" aria-label="Tableau" tabindex="0"><table>')
    .replace(/<\/table>/g, '</table></div>')
  const html = withTables.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const text = stripTags(inner)
    let id = slugify(text) || 'section'
    while (used.has(id)) id += '-2'
    used.add(id)
    toc.push({ id, text })
    return `<h2 id="${id}">${inner}</h2>`
  })

  const faq: FaqItem[] = []
  const faqStart = html.search(/<h2 id="[^"]*">[^<]*(questions fr[ée]quentes|faq)[^<]*<\/h2>/i)
  if (faqStart !== -1) {
    const afterHeading = html.indexOf('</h2>', faqStart) + 5
    const nextH2 = html.indexOf('<h2', afterHeading)
    const section = html.slice(afterHeading, nextH2 === -1 ? undefined : nextH2)
    const parts = section.split(/<h3>/).slice(1)
    for (const part of parts) {
      const [question, ...rest] = part.split('</h3>')
      // Stop at a horizontal rule: what follows is the sources footer, not an answer.
      const answer = stripTags(rest.join('</h3>').split('<hr>')[0])
      if (question && answer) faq.push({ question: stripTags(question), answer })
    }
  }

  return { html, toc, faq }
}

function readSlugs(dir: string): string[] {
  const full = path.join(CONTENT_DIR, dir)
  if (!fs.existsSync(full)) return []
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''))
}

function readFile(dir: string, slug: string) {
  const full = path.join(CONTENT_DIR, dir, `${slug}.md`)
  if (!fs.existsSync(full)) return null
  const raw = fs.readFileSync(full, 'utf8')
  return matter(raw)
}

/** Front matter shared by articles and guides. All fields but `title` are optional. */
type Editorial = {
  slug: string
  title: string
  excerpt?: string
  /** ISO date (YYYY-MM-DD). */
  publishedAt?: string
  /** ISO date of the last real update; shown and used as dateModified when set. */
  updatedAt?: string
  /** Defaults to « La rédaction ». */
  author?: string
  /** Path of a file under /public, e.g. /images/articles/facture.jpg (1600×900 conseillé). */
  image?: string
  imageAlt?: string
  /** Credit line shown under the image (photographer, licence). */
  imageCredit?: string
  seoTitle?: string
  seoDescription?: string
  html: string
  toc: TocItem[]
  faq: FaqItem[]
}

export type Post = Editorial & {
  category: string
  relatedGuides?: string[]
}

export type Guide = Editorial & {
  relatedPosts?: string[]
}

/** gray-matter turns unquoted YAML dates into Date objects: normalise to ISO strings. */
function isoDate(value: unknown): string | undefined {
  if (!value) return undefined
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value)
}

async function parseEditorial(dir: 'posts' | 'guides', slug: string): Promise<(Editorial & { data: Record<string, unknown> }) | null> {
  const file = readFile(dir, slug)
  if (!file) return null
  const d = file.data
  const { html, toc, faq } = enrichHtml(frenchSpacingHtml(await markdownToHtml(file.content)))
  return {
    slug,
    title: frenchSpacing(d.title),
    excerpt: d.excerpt && frenchSpacing(d.excerpt),
    publishedAt: isoDate(d.publishedAt),
    updatedAt: isoDate(d.updatedAt),
    // « La rédaction » is the default byline: keep it implicit so it renders consistently.
    author: d.author && !/^la r[ée]daction$/i.test(String(d.author).trim()) ? d.author : undefined,
    image: d.image,
    imageAlt: d.imageAlt,
    imageCredit: d.imageCredit,
    seoTitle: d.seoTitle,
    seoDescription: d.seoDescription,
    html,
    toc,
    faq,
    data: d,
  }
}

export type Artisan = {
  slug: string
  name: string
  metier: string
  region: string
  ville?: string
  description?: string
  website?: string
  phone?: string
}

/** Today's date (YYYY-MM-DD) in France, whatever the build server's time zone. */
function todayInFrance(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date())
}

/**
 * An article dated in the future is scheduled: it stays out of the site until
 * the first build on or after that day (see .github/workflows/deploy.yml).
 * `npm run dev` shows it, so it can be proofread beforehand.
 */
function isScheduled(publishedAt?: string): boolean {
  if (process.env.NODE_ENV === 'development') return false
  return Boolean(publishedAt && publishedAt > todayInFrance())
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const base = await parseEditorial('posts', slug)
  if (!base || isScheduled(base.publishedAt)) return null
  const { data, ...rest } = base
  return { ...rest, category: data.category as string, relatedGuides: (data.relatedGuides as string[]) ?? [] }
}

export async function getAllPosts(): Promise<Post[]> {
  const posts = await Promise.all(readSlugs('posts').map((slug) => getPostBySlug(slug)))
  return posts
    .filter((p): p is Post => p !== null)
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
}

export async function getPostsByCategory(category: string): Promise<Post[]> {
  const posts = await getAllPosts()
  return posts.filter((p) => p.category === category)
}

/**
 * Same-category posts, excluding the current one, newest first.
 * Falls back to the most recent posts so an article is never a dead end.
 */
export async function getRelatedPosts(slug: string, category: string, limit = 3): Promise<Post[]> {
  const posts = await getAllPosts()
  const others = posts.filter((p) => p.slug !== slug)
  const sameCategory = others.filter((p) => p.category === category)
  const filler = others.filter((p) => p.category !== category)
  return [...sameCategory, ...filler].slice(0, limit)
}

export async function getAllCategories(): Promise<string[]> {
  const posts = await getAllPosts()
  return Array.from(new Set(posts.map((p) => p.category))).filter(Boolean)
}

export async function getGuideBySlug(slug: string): Promise<Guide | null> {
  const base = await parseEditorial('guides', slug)
  if (!base) return null
  const { data, ...rest } = base
  return { ...rest, relatedPosts: (data.relatedPosts as string[]) ?? [] }
}

export async function getAllGuides(): Promise<Guide[]> {
  const guides = await Promise.all(readSlugs('guides').map((slug) => getGuideBySlug(slug)))
  return guides.filter((g): g is Guide => g !== null)
}

export function getAllArtisans(): Artisan[] {
  const slugs = readSlugs('artisans')
  return slugs
    .map((slug) => {
      const file = readFile('artisans', slug)!
      return {
        slug,
        name: file.data.name,
        metier: file.data.metier,
        region: file.data.region,
        ville: file.data.ville,
        description: file.data.description,
        website: file.data.website,
        phone: file.data.phone,
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function getArtisanBySlug(slug: string): Artisan | null {
  const file = readFile('artisans', slug)
  if (!file) return null
  return {
    slug,
    name: file.data.name,
    metier: file.data.metier,
    region: file.data.region,
    ville: file.data.ville,
    description: file.data.description,
    website: file.data.website,
    phone: file.data.phone,
  }
}

export function getArtisansByRegionMetier(region: string, metier: string): Artisan[] {
  return getAllArtisans().filter((a) => a.region === region && a.metier === metier)
}

export type RegionMetier = { region: string; metier: string; count: number }

/**
 * Every region/metier combination that has at least one artisan — the exact set
 * of `/annuaire/[region]/[metier]` routes, so listings can be linked from the
 * directory instead of existing only in the sitemap.
 */
export function getRegionMetierPairs(): RegionMetier[] {
  const counts = new Map<string, RegionMetier>()
  for (const a of getAllArtisans()) {
    const key = `${a.region}|${a.metier}`
    const existing = counts.get(key)
    if (existing) existing.count += 1
    else counts.set(key, { region: a.region, metier: a.metier, count: 1 })
  }
  return Array.from(counts.values()).sort(
    (a, b) => a.metier.localeCompare(b.metier) || a.region.localeCompare(b.region)
  )
}

/** Artisans sharing the metier or the region, excluding the current one. */
export function getRelatedArtisans(artisan: Artisan, limit = 3): Artisan[] {
  const others = getAllArtisans().filter((a) => a.slug !== artisan.slug)
  const sameMetier = others.filter((a) => a.metier === artisan.metier)
  const sameRegion = others.filter((a) => a.metier !== artisan.metier && a.region === artisan.region)
  const rest = others.filter((a) => a.metier !== artisan.metier && a.region !== artisan.region)
  return [...sameMetier, ...sameRegion, ...rest].slice(0, limit)
}
