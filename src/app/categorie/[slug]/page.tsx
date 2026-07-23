import type { Metadata } from 'next'
import { getAllCategories, getPostsByCategory } from '@/lib/content'
import { ArticleCard } from '@/components/ArticleCard'
import { Icon } from '@/components/Icon'
import { getCategoryIcon } from '@/lib/categories'

export async function generateStaticParams() {
  const categories = await getAllCategories()
  return categories.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const label = slug.replace(/-/g, ' ')
  return {
    title: label,
    description: `Articles de la catégorie ${label} sur le Journal des Artisans.`,
    alternates: { canonical: `/categorie/${slug}` },
  }
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const posts = await getPostsByCategory(slug)

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-10 flex items-center gap-3">
        <span className="hard-shadow-sm flex h-12 w-12 items-center justify-center rounded-full border-2 border-border bg-accent text-accent-foreground">
          <Icon icon={getCategoryIcon(slug)} className="h-5 w-5" strokeWidth={2.5} />
        </span>
        <h1 className="font-display text-3xl font-black uppercase capitalize text-foreground sm:text-4xl">
          {slug.replace(/-/g, ' ')}
        </h1>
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
    </main>
  )
}
