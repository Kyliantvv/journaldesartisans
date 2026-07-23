import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CalendarDays } from 'lucide-react'
import { getAllPosts, getPostBySlug, getGuideBySlug } from '@/lib/content'
import { JsonLd } from '@/components/JsonLd'
import { CoverArt } from '@/components/CoverArt'
import { GuideCard } from '@/components/GuideCard'
import { getCategoryIcon } from '@/lib/categories'

export async function generateStaticParams() {
  const posts = await getAllPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) return {}
  const title = post.seoTitle || post.title
  const description = post.seoDescription || post.excerpt
  return {
    title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: 'article',
      title,
      description,
      publishedTime: post.publishedAt,
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()

  const relatedGuides = (
    await Promise.all((post.relatedGuides ?? []).map((s) => getGuideBySlug(s)))
  ).filter((g) => g !== null)

  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          author: { '@type': 'Organization', name: 'Journal des Artisans' },
        }}
      />
      <CoverArt seed={post.slug} Icon={getCategoryIcon(post.category)} className="h-56 w-full border-b-2 border-border sm:h-72" />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          {post.category && (
            <Link
              href={`/categorie/${post.category}`}
              className="border-2 border-border bg-accent px-3 py-1 text-xs font-bold uppercase capitalize text-accent-foreground"
            >
              {post.category.replace(/-/g, ' ')}
            </Link>
          )}
          {post.publishedAt && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5" strokeWidth={2} />
              {new Date(post.publishedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          )}
        </div>
        <h1 className="mt-4 font-display text-3xl font-black uppercase leading-tight text-foreground sm:text-4xl">
          {post.title}
        </h1>
        <div
          className="prose prose-neutral dark:prose-invert mt-8 max-w-none prose-headings:font-display prose-headings:uppercase prose-a:text-primary prose-a:font-bold"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
        {relatedGuides.length > 0 && (
          <aside className="mt-12 border-t-2 border-border pt-8">
            <h2 className="mb-4 font-display text-xl font-black uppercase text-foreground">Guides liés</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedGuides.map((g) => (
                <GuideCard key={g.slug} guide={g} />
              ))}
            </div>
          </aside>
        )}
      </article>
    </main>
  )
}
