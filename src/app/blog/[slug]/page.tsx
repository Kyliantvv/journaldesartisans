import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CalendarDays } from 'lucide-react'
import { getAllPosts, getPostBySlug, getGuideBySlug, getRelatedPosts } from '@/lib/content'
import { JsonLd } from '@/components/JsonLd'
import { CoverArt } from '@/components/CoverArt'
import { GuideCard } from '@/components/GuideCard'
import { ArticleCard } from '@/components/ArticleCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { getCategoryIcon, getCategoryLabel } from '@/lib/categories'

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
    // `absolute` skips the "| Journal des Artisans" template: SEO titles are
    // already written to fill the ~60-character SERP budget on their own.
    title: { absolute: title },
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: 'article',
      url: `/blog/${slug}`,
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

  const [relatedGuides, relatedPosts] = await Promise.all([
    Promise.all((post.relatedGuides ?? []).map((s) => getGuideBySlug(s))).then((guides) =>
      guides.filter((g) => g !== null)
    ),
    getRelatedPosts(post.slug, post.category, 3),
  ])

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
        <Breadcrumbs
          items={[
            { name: 'Blog', href: '/blog' },
            ...(post.category
              ? [{ name: getCategoryLabel(post.category), href: `/categorie/${post.category}` }]
              : []),
            { name: post.title },
          ]}
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {post.category && (
            <Link
              href={`/categorie/${post.category}`}
              className="border-2 border-border bg-accent px-3 py-1 text-xs font-bold uppercase text-accent-foreground"
            >
              {getCategoryLabel(post.category)}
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

        {relatedPosts.length > 0 && (
          <aside className="mt-12 border-t-2 border-border pt-8">
            <h2 className="mb-4 font-display text-xl font-black uppercase text-foreground">
              À lire aussi
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {relatedPosts.map((p) => (
                <ArticleCard key={p.slug} post={p} />
              ))}
            </div>
          </aside>
        )}

        <aside className="hard-shadow mt-12 border-2 border-border bg-muted p-5">
          <p className="text-sm font-medium text-foreground">
            Vous cherchez un professionnel ? Consultez l&apos;
            <Link href="/annuaire" className="font-bold text-primary hover:underline">
              annuaire des artisans
            </Link>{' '}
            par métier et par région, ou parcourez{' '}
            <Link href="/guides" className="font-bold text-primary hover:underline">
              tous nos guides
            </Link>
            .
          </p>
        </aside>
      </article>
    </main>
  )
}
