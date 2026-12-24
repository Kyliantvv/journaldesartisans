import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllPosts, getPostBySlug, getGuideBySlug, getRelatedPosts } from '@/lib/content'
import { JsonLd } from '@/components/JsonLd'
import { GuideCard } from '@/components/GuideCard'
import { ArticleCard } from '@/components/ArticleCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { CategoryLabel } from '@/components/CategoryLabel'
import { EditorialByline } from '@/components/EditorialHeader'
import { EditorialMedia } from '@/components/EditorialMedia'
import { ModeleCta } from '@/components/ModeleCta'
import { QuizCta } from '@/components/QuizCta'
import { TableOfContents } from '@/components/TableOfContents'
import { getCategoryLabel } from '@/lib/categories'
import { OPEN_GRAPH_BASE } from '@/lib/metadata'
import { getModeleForPost } from '@/lib/modeles'
import { articleJsonLd, faqJsonLd } from '@/lib/structured-data'
import { PROSE_CLASSES } from '@/lib/prose'

export const dynamicParams = false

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
      ...OPEN_GRAPH_BASE,
      type: 'article',
      url: `/blog/${slug}`,
      title,
      description,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? post.publishedAt,
      section: getCategoryLabel(post.category),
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
  const faq = faqJsonLd(post.faq)
  const modele = getModeleForPost(post.slug)

  return (
    <main>
      <JsonLd
        data={articleJsonLd({
          path: `/blog/${post.slug}`,
          title: post.title,
          description: post.excerpt,
          publishedAt: post.publishedAt,
          updatedAt: post.updatedAt,
          author: post.author,
          image: post.image,
          section: getCategoryLabel(post.category),
        })}
      />
      {faq && <JsonLd data={faq} />}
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
        <EditorialByline
          author={post.author}
          publishedAt={post.publishedAt}
          updatedAt={post.updatedAt}
          html={post.html}
        />
        {post.image && (
          <figure className="mt-8">
            <EditorialMedia
              image={post.image}
              alt={post.imageAlt}
              className="aspect-[16/9] w-full rounded-xl"
              sizes="(min-width: 768px) 720px, 100vw"
              preload
            />
            {post.imageCredit && (
              <figcaption className="mt-2 text-xs text-muted-foreground">{post.imageCredit}</figcaption>
            )}
          </figure>
        )}
        <TableOfContents items={post.toc} />
        <div className={PROSE_CLASSES} dangerouslySetInnerHTML={{ __html: post.html }} />

        {modele && <ModeleCta modele={modele} className="mt-12" />}

        {post.category === 'visibilite' && <QuizCta className="mt-12" />}

        {relatedGuides.length > 0 && (
          <aside className="mt-12 border-t border-border pt-8">
            <h2 className="mb-4 font-display text-2xl font-bold text-foreground">Pour aller plus loin</h2>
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

        <aside className="mt-12 rounded-lg bg-muted p-5 text-sm text-foreground">
          Une erreur, une info qui a changé ?{' '}
          <Link href="/contact" className="font-bold text-link hover:underline">
            Signale-la nous
          </Link>
          , on met l&apos;article à jour.
        </aside>
      </article>
    </main>
  )
}
