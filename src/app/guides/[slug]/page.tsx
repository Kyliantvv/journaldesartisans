import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { BookOpen } from 'lucide-react'
import { getAllGuides, getGuideBySlug, getPostBySlug } from '@/lib/content'
import { JsonLd } from '@/components/JsonLd'
import { CoverArt } from '@/components/CoverArt'
import { ArticleCard } from '@/components/ArticleCard'

export async function generateStaticParams() {
  const guides = await getAllGuides()
  return guides.map((guide) => ({ slug: guide.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const guide = await getGuideBySlug(slug)
  if (!guide) return {}
  const title = guide.seoTitle || guide.title
  const description = guide.seoDescription || guide.excerpt
  return {
    title,
    description,
    alternates: { canonical: `/guides/${slug}` },
    openGraph: { type: 'article', title, description },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const guide = await getGuideBySlug(slug)
  if (!guide) notFound()

  const relatedPosts = (
    await Promise.all((guide.relatedPosts ?? []).map((s) => getPostBySlug(s)))
  ).filter((p) => p !== null)

  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: guide.title,
          description: guide.excerpt,
          author: { '@type': 'Organization', name: 'Journal des Artisans' },
        }}
      />
      <CoverArt seed={guide.slug} Icon={BookOpen} className="h-56 w-full border-b-2 border-border sm:h-72" />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <span className="border-2 border-border bg-secondary px-3 py-1 text-xs font-bold uppercase text-secondary-foreground">
          Guide complet
        </span>
        <h1 className="mt-4 font-display text-3xl font-black uppercase leading-tight text-foreground sm:text-4xl">
          {guide.title}
        </h1>
        <div
          className="prose prose-neutral dark:prose-invert mt-8 max-w-none prose-headings:font-display prose-headings:uppercase prose-a:text-primary prose-a:font-bold"
          dangerouslySetInnerHTML={{ __html: guide.html }}
        />
        {relatedPosts.length > 0 && (
          <aside className="mt-12 border-t-2 border-border pt-8">
            <h2 className="mb-4 font-display text-xl font-black uppercase text-foreground">Articles liés</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {relatedPosts.map((p) => (
                <ArticleCard key={p.slug} post={p} />
              ))}
            </div>
          </aside>
        )}
      </article>
    </main>
  )
}
