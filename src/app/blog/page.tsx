import { getAllPosts } from '@/lib/content'
import { ArticleCard } from '@/components/ArticleCard'

export const metadata = {
  title: 'Blog',
  description: 'Tous les articles du Journal des Artisans.',
  alternates: { canonical: '/blog' },
}

export default async function BlogPage() {
  const posts = await getAllPosts()

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-10">
        <h1 className="font-display text-3xl font-black uppercase text-foreground sm:text-4xl">Blog</h1>
        <p className="mt-2 font-medium text-muted-foreground">
          Conseils pratiques et actualités pour les artisans français.
        </p>
      </div>
      {posts.length === 0 ? (
        <p className="text-muted-foreground">Aucun article publié pour le moment.</p>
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
