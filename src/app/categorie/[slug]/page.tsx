import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllCategories, getAllGuides, getPostsByCategory } from '@/lib/content'
import { ArticleCard } from '@/components/ArticleCard'
import { GuideCard } from '@/components/GuideCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { CategoryNav } from '@/components/CategoryNav'
import { Icon } from '@/components/Icon'
import { getCategoryIcon, getCategoryMeta } from '@/lib/categories'

export async function generateStaticParams() {
  const categories = await getAllCategories()
  return categories.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { seoTitle, seoDescription } = getCategoryMeta(slug)
  return {
    title: { absolute: seoTitle },
    description: seoDescription,
    alternates: { canonical: `/categorie/${slug}` },
    openGraph: { url: `/categorie/${slug}`, title: seoTitle, description: seoDescription },
  }
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const posts = await getPostsByCategory(slug)
  const { label, seoDescription } = getCategoryMeta(slug)

  // Guides referenced by the articles of this category, so the hub also feeds
  // link equity into the deeper guide pages.
  const referenced = new Set(posts.flatMap((p) => p.relatedGuides ?? []))
  const allGuides = await getAllGuides()
  const relatedGuides = allGuides.filter((g) => referenced.has(g.slug))

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <Breadcrumbs items={[{ name: 'Blog', href: '/blog' }, { name: label }]} />
      <div className="mb-8 mt-4">
        <div className="flex items-center gap-3">
          <span className="hard-shadow-sm flex h-12 w-12 items-center justify-center rounded-full border-2 border-border bg-accent text-accent-foreground">
            <Icon icon={getCategoryIcon(slug)} className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <h1 className="font-display text-3xl font-black uppercase text-foreground sm:text-4xl">
            {label}
          </h1>
        </div>
        <p className="mt-4 max-w-2xl font-medium text-muted-foreground">{seoDescription}</p>
      </div>
      <div className="mb-10">
        <CategoryNav activeSlug={slug} />
      </div>
      {posts.length === 0 ? (
        <p className="text-muted-foreground">Aucun article dans cette catégorie pour le moment.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <ArticleCard key={post.slug} post={post} />
          ))}
        </div>
      )}

      {relatedGuides.length > 0 && (
        <section className="mt-16 border-t-2 border-border pt-10">
          <h2 className="mb-6 font-display text-2xl font-black uppercase text-foreground">
            Guides à lire ensuite
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {relatedGuides.map((guide) => (
              <GuideCard key={guide.slug} guide={guide} />
            ))}
          </div>
        </section>
      )}

      <p className="mt-12 text-sm font-medium text-muted-foreground">
        Retour à{' '}
        <Link href="/blog" className="font-bold text-primary hover:underline">
          tous les articles du blog
        </Link>{' '}
        ou consultez l&apos;
        <Link href="/annuaire" className="font-bold text-primary hover:underline">
          annuaire des artisans
        </Link>
        .
      </p>
    </main>
  )
}
