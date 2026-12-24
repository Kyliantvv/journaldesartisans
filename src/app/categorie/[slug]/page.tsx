import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getAllGuides, getPostsByCategory } from '@/lib/content'
import { ArticleCard } from '@/components/ArticleCard'
import { GuideCard } from '@/components/GuideCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { CategoryNav } from '@/components/CategoryNav'
import { QuizCta } from '@/components/QuizCta'
import { CATEGORY_SLUGS, getCategoryMeta } from '@/lib/categories'
import { shareMetadata } from '@/lib/metadata'

export const dynamicParams = false

export function generateStaticParams() {
  return CATEGORY_SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { seoTitle, seoDescription } = getCategoryMeta(slug)
  const posts = await getPostsByCategory(slug)
  return {
    title: { absolute: seoTitle },
    description: seoDescription,
    alternates: { canonical: `/categorie/${slug}` },
    ...shareMetadata({ path: `/categorie/${slug}`, title: seoTitle, description: seoDescription }),
    // A rubrique with no article yet is a thin page: keep it out of the index.
    ...(posts.length === 0 && { robots: { index: false, follow: true } }),
  }
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!(CATEGORY_SLUGS as readonly string[]).includes(slug)) notFound()
  const posts = await getPostsByCategory(slug)
  const { label, seoDescription, color, icon: Icon } = getCategoryMeta(slug)

  // Guides referenced by the articles of this rubrique, so the hub also feeds
  // link equity into the deeper guide pages.
  const referenced = new Set(posts.flatMap((p) => p.relatedGuides ?? []))
  const allGuides = await getAllGuides()
  const relatedGuides = allGuides.filter((g) => referenced.has(g.slug))

  return (
    <main>
      <div style={{ background: color.soft }}>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <Breadcrumbs items={[{ name: 'Articles', href: '/blog' }, { name: label }]} />
          <div className="mt-5 flex items-center gap-3">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-lg text-white"
              style={{ background: color.solid }}
            >
              <Icon className="h-5 w-5" strokeWidth={2} />
            </span>
            <h1 className="font-display text-3xl font-bold sm:text-4xl" style={{ color: color.text }}>
              {label}
            </h1>
          </div>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-foreground/80">{seoDescription}</p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-10">
          <CategoryNav activeSlug={slug} />
        </div>
        {slug === 'visibilite' && <QuizCta className="mb-10" />}
        {posts.length === 0 ? (
          <p className="rounded-lg bg-muted p-6 text-muted-foreground">
            Les premiers articles de cette rubrique arrivent bientôt. En attendant, jette un œil aux{' '}
            <Link href="/blog" className="font-bold text-link hover:underline">
              derniers articles
            </Link>
            .
          </p>
        ) : (
          <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            <h2 className="sr-only">Articles de la rubrique</h2>
            {posts.map((post) => (
              <ArticleCard key={post.slug} post={post} showLabel={false} />
            ))}
          </div>
        )}

        {relatedGuides.length > 0 && (
          <section className="mt-16 border-t border-border pt-10">
            <h2 className="mb-6 font-display text-2xl font-bold text-foreground">Guides à lire ensuite</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedGuides.map((guide) => (
                <GuideCard key={guide.slug} guide={guide} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
