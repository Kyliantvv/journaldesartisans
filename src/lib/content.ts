import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { remark } from 'remark'
import remarkGfm from 'remark-gfm'
import remarkHtml from 'remark-html'

const CONTENT_DIR = path.join(process.cwd(), 'content')

async function markdownToHtml(markdown: string): Promise<string> {
  const result = await remark().use(remarkGfm).use(remarkHtml).process(markdown)
  return result.toString()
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

export type Post = {
  slug: string
  title: string
  category: string
  excerpt?: string
  publishedAt?: string
  seoTitle?: string
  seoDescription?: string
  relatedGuides?: string[]
  html: string
}

export type Guide = {
  slug: string
  title: string
  excerpt?: string
  seoTitle?: string
  seoDescription?: string
  relatedPosts?: string[]
  html: string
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

export async function getAllPosts(): Promise<Post[]> {
  const slugs = readSlugs('posts')
  const posts = await Promise.all(
    slugs.map(async (slug) => {
      const file = readFile('posts', slug)!
      return {
        slug,
        title: file.data.title,
        category: file.data.category,
        excerpt: file.data.excerpt,
        publishedAt: file.data.publishedAt,
        seoTitle: file.data.seoTitle,
        seoDescription: file.data.seoDescription,
        relatedGuides: file.data.relatedGuides ?? [],
        html: await markdownToHtml(file.content),
      }
    })
  )
  return posts.sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const file = readFile('posts', slug)
  if (!file) return null
  return {
    slug,
    title: file.data.title,
    category: file.data.category,
    excerpt: file.data.excerpt,
    publishedAt: file.data.publishedAt,
    seoTitle: file.data.seoTitle,
    seoDescription: file.data.seoDescription,
    relatedGuides: file.data.relatedGuides ?? [],
    html: await markdownToHtml(file.content),
  }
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

export async function getAllGuides(): Promise<Guide[]> {
  const slugs = readSlugs('guides')
  return Promise.all(
    slugs.map(async (slug) => {
      const file = readFile('guides', slug)!
      return {
        slug,
        title: file.data.title,
        excerpt: file.data.excerpt,
        seoTitle: file.data.seoTitle,
        seoDescription: file.data.seoDescription,
        relatedPosts: file.data.relatedPosts ?? [],
        html: await markdownToHtml(file.content),
      }
    })
  )
}

export async function getGuideBySlug(slug: string): Promise<Guide | null> {
  const file = readFile('guides', slug)
  if (!file) return null
  return {
    slug,
    title: file.data.title,
    excerpt: file.data.excerpt,
    seoTitle: file.data.seoTitle,
    seoDescription: file.data.seoDescription,
    relatedPosts: file.data.relatedPosts ?? [],
    html: await markdownToHtml(file.content),
  }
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
