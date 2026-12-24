import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllGuides, getGuideBySlug, getPostBySlug } from '@/lib/content'
import { JsonLd } from '@/components/JsonLd'
import { ArticleCard } from '@/components/ArticleCard'
import { EditorialMedia } from '@/components/EditorialMedia'
import { GuideCard } from '@/components/GuideCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { EditorialByline } from '@/components/EditorialHeader'
import { TableOfContents } from '@/components/TableOfContents'
import { OPEN_GRAPH_BASE } from '@/lib/metadata'
import { articleJsonLd, faqJsonLd } from '@/lib/structured-data'
import { PROSE_CLASSES } from '@/lib/prose'

export const dynamicParams = false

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
    // `absolute` skips the "| Journal des Artisans" template: SEO titles are
    // already written to fill the ~60-character SERP budget on their own.
    title: { absolute: title },
    description,
    alternates: { canonical: `/guides/${slug}` },
    openGraph: {
      ...OPEN_GRAPH_BASE,
      type: 'article',
      url: `/guides/${slug}`,
      title,
      description,
      modifiedTime: guide.updatedAt ?? guide.publishedAt,
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const guide = await getGuideBySlug(slug)
  if (!guide) notFound()

  const [relatedPosts, allGuides] = await Promise.all([
    Promise.all((guide.relatedPosts ?? []).map((s) => getPostBySlug(s))).then((posts) =>
      posts.filter((p) => p !== null)
    ),
    getAllGuides(),
  ])
  const otherGuides = allGuides.filter((g) => g.slug !== guide.slug).slice(0, 2)

  return (
    <main>
      <JsonLd
        data={articleJsonLd({
          path: `/guides/${guide.slug}`,
          title: guide.title,
          description: guide.excerpt,
          publishedAt: guide.publishedAt,
          updatedAt: guide.updatedAt,
          author: guide.author,
          image: guide.image,
          section: 'Guides',
        })}
      />
      {faqJsonLd(guide.faq) && <JsonLd data={faqJsonLd(guide.faq)!} />}
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Breadcrumbs items={[{ name: 'Guides', href: '/guides' }, { name: guide.title }]} />
        <span className="mt-6 inline-block rounded-md bg-primary px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-primary-foreground">
          Guide complet
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-foreground sm:text-[2.6rem]">
          {guide.title}
        </h1>
        <EditorialByline
          author={guide.author}
          publishedAt={guide.publishedAt}
          updatedAt={guide.updatedAt}
          html={guide.html}
        />
        {guide.image && (
          <figure className="mt-8">
            <EditorialMedia
              image={guide.image}
              alt={guide.imageAlt}
              className="aspect-[16/9] w-full rounded-xl"
              sizes="(min-width: 768px) 720px, 100vw"
              preload
            />
            {guide.imageCredit && (
              <figcaption className="mt-2 text-xs text-muted-foreground">{guide.imageCredit}</figcaption>
            )}
          </figure>
        )}
        <TableOfContents items={guide.toc} />
        <div
          className={PROSE_CLASSES}
          dangerouslySetInnerHTML={{ __html: guide.html }}
        />
        {relatedPosts.length > 0 && (
          <aside className="mt-12 border-t border-border pt-8">
            <h2 className="mb-4 font-display text-2xl font-bold text-foreground">Articles liés</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {relatedPosts.map((p) => (
                <ArticleCard key={p.slug} post={p} />
              ))}
            </div>
          </aside>
        )}

        {otherGuides.length > 0 && (
          <aside className="mt-12 border-t border-border pt-8">
            <h2 className="mb-4 font-display text-2xl font-bold text-foreground">
              Autres guides
            </h2>
            <div className="grid gap-4">
              {otherGuides.map((g) => (
                <GuideCard key={g.slug} guide={g} />
              ))}
            </div>
          </aside>
        )}

        <p className="mt-12 text-sm text-muted-foreground">
          Retour à{' '}
          <Link href="/guides" className="font-bold text-link hover:underline">
            tous les guides
          </Link>{' '}
          ou aux{' '}
          <Link href="/blog" className="font-bold text-link hover:underline">
            derniers articles du blog
          </Link>
          .
        </p>
      </article>
    </main>
  )
}
