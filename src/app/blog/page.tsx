import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getAllGuides, getAllPosts } from '@/lib/content'
import { ArticleCard } from '@/components/ArticleCard'
import { GuideCard } from '@/components/GuideCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { CategoryNav } from '@/components/CategoryNav'
import { shareMetadata } from '@/lib/metadata'

const TITLE = 'Blog artisans : actualités, aides et conseils pratiques'
const DESCRIPTION =
  "Tous les articles du Journal des Artisans : aides, label RGE, facture électronique, devis, avis Google et outils numériques."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/blog' },
  ...shareMetadata({ path: '/blog', title: TITLE, description: DESCRIPTION }),
}

export default async function BlogPage() {
  const [posts, guides] = await Promise.all([getAllPosts(), getAllGuides()])

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: 'Articles' }]} />
      <div className="mb-8 mt-4">
        <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">Tous les articles</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Conseils pratiques et actualités pour les artisans français. Pour aller plus loin, nos{' '}
          <Link href="/guides" className="font-bold text-link hover:underline">
            guides complets
          </Link>{' '}
          détaillent chaque sujet étape par étape.
        </p>
      </div>
      <div className="mb-10">
        <CategoryNav />
      </div>
      {posts.length === 0 ? (
        <p className="text-muted-foreground">Aucun article publié pour le moment.</p>
      ) : (
        <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          <h2 className="sr-only">Liste des articles</h2>
          {posts.map((post) => (
            <ArticleCard key={post.slug} post={post} />
          ))}
        </div>
      )}

      {guides.length > 0 && (
        <section className="mt-16 border-t border-border pt-10">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-display text-2xl font-bold text-foreground">Nos guides complets</h2>
            <Link href="/guides" className="flex items-center gap-1 text-sm font-bold text-link hover:underline">
              Tout voir
              <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {guides.slice(0, 2).map((guide) => (
              <GuideCard key={guide.slug} guide={guide} />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
