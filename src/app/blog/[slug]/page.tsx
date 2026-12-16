import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllPosts, getPostBySlug, getGuideBySlug, getRelatedPosts } from '@/lib/content'
import { JsonLd } from '@/components/JsonLd'
import { CategoryLabel } from '@/components/CategoryLabel'
import { GuideCard } from '@/components/GuideCard'
import { ArticleCard } from '@/components/ArticleCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { getCategoryLabel } from '@/lib/categories'
import { formatDate, readingTime } from '@/lib/format'
import { SITE_URL } from '@/lib/site'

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
          dateModified: post.publishedAt,
          mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
          author: { '@type': 'Organization', name: 'La rédaction du Journal des Artisans', url: SITE_URL },
          publisher: { '@type': 'Organization', name: 'Legend Web', url: 'https://legendweb.fr' },
        }}
      />
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Breadcrumbs
          items={[
            { name: 'Articles', href: '/blog' },
            ...(post.category
              ? [{ name: getCategoryLabel(post.category), href: `/categorie/${post.category}` }]
              : []),
            { name: post.title },
          ]}
        />
        <div className="mt-6">{post.category && <CategoryLabel slug={post.category} link />}</div>
        <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-foreground sm:text-[2.6rem]">
          {post.title}
        </h1>
        <p className="mt-4 border-b border-border pb-6 text-sm text-muted-foreground">
          Par la rédaction
          {post.publishedAt && <> · Publié le {formatDate(post.publishedAt)}</>} · {readingTime(post.html)} min de
          lecture
        </p>
        <div
          className="prose prose-slate mt-8 max-w-none prose-headings:font-display prose-headings:font-bold prose-h2:mt-10 prose-a:text-link prose-a:font-semibold prose-table:text-sm prose-th:bg-muted prose-th:px-3 prose-td:px-3 prose-p:leading-relaxed"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
        {relatedGuides.length > 0 && (
          <aside className="mt-12 border-t border-border pt-8">
            <h2 className="mb-4 font-display text-2xl font-bold text-foreground">Guides liés</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedGuides.map((g) => (
                <GuideCard key={g.slug} guide={g} />
              ))}
            </div>
          </aside>
        )}

        {relatedPosts.length > 0 && (
          <aside className="mt-12 border-t border-border pt-8">
            <h2 className="mb-4 font-display text-2xl font-bold text-foreground">À lire aussi</h2>
            <div className="grid gap-6 sm:grid-cols-3">
              {relatedPosts.map((p) => (
                <ArticleCard key={p.slug} post={p} />
              ))}
            </div>
          </aside>
        )}

        <aside className="mt-12 rounded-lg bg-muted p-5">
          <p className="text-sm text-foreground">
            Tu veux aller plus loin ? Parcours{' '}
            <Link href="/guides" className="font-bold text-link hover:underline">
              tous nos guides
            </Link>
            .
          </p>
        </aside>
      </article>
    </main>
  )
}
