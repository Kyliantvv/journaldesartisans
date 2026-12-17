import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getAllPosts, getAllGuides } from '@/lib/content'
import { ArticleCard, ArticleRow } from '@/components/ArticleCard'
import { GuideCard } from '@/components/GuideCard'
import { CategoryLabel } from '@/components/CategoryLabel'
import { EditorialMedia } from '@/components/EditorialMedia'
import { CATEGORY_SLUGS, getCategoryColor, getCategoryIcon, getCategoryLabel } from '@/lib/categories'
import { formatDate, readingTime } from '@/lib/format'
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site'

const TITLE = `${SITE_NAME} : aides, réglementation et gestion pour artisans`

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { url: '/', title: TITLE, description: SITE_DESCRIPTION },
}

export default async function Home() {
  const [posts, guides] = await Promise.all([getAllPosts(), getAllGuides()])
  const [une, ...rest] = posts

  // One column per rubrique that has articles besides the une, in editorial order.
  const columns = CATEGORY_SLUGS.map((slug) => ({
    slug,
    posts: rest.filter((p) => p.category === slug).slice(0, 3),
  }))
    .filter((c) => c.posts.length > 0)
    .slice(0, 4)

  return (
    <main>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {une && (
          <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-10">
            <Link href={`/blog/${une.slug}`} aria-hidden="true" tabIndex={-1}>
              <EditorialMedia
                image={une.image}
                alt={une.imageAlt}
                Icon={getCategoryIcon(une.category)}
                color={getCategoryColor(une.category)}
                className="h-64 w-full rounded-xl sm:h-96"
                sizes="(min-width: 1024px) 640px, 100vw"
                priority
              />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">À la une</span>
                <CategoryLabel slug={une.category} link />
              </div>
              <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-foreground sm:text-[2.6rem]">
                <Link href={`/blog/${une.slug}`} className="hover:text-link">
                  {une.title}
                </Link>
              </h1>
              {une.excerpt && (
                <div className="mt-5 rounded-lg bg-amber-50 p-4 text-[15px] leading-relaxed text-foreground ring-1 ring-amber-200">
                  <strong>L&apos;essentiel :</strong> {une.excerpt}
                </div>
              )}
              <p className="mt-4 text-sm text-muted-foreground">
                Par {une.author ?? 'la rédaction'} · {formatDate(une.updatedAt ?? une.publishedAt)} ·{' '}
                {readingTime(une.html)} min de lecture
              </p>
            </div>
          </section>
        )}

        {columns.length > 0 && (
          <section className="grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {columns.map(({ slug, posts: colPosts }) => {
              const color = getCategoryColor(slug)
              const [first, ...others] = colPosts
              return (
                <div key={slug}>
                  <Link
                    href={`/categorie/${slug}`}
                    className="mb-4 block border-b-[3px] pb-2.5 text-sm font-extrabold uppercase tracking-wider hover:opacity-75"
                    style={{ color: color.text, borderColor: color.solid }}
                  >
                    {getCategoryLabel(slug)}
                  </Link>
                  <ArticleCard post={first} showLabel={false} />
                  <div className="mt-4">
                    {others.map((p) => (
                      <ArticleRow key={p.slug} post={p} />
                    ))}
                  </div>
                </div>
              )
            })}
          </section>
        )}
      </div>

      {guides.length > 0 && (
        <section className="bg-gradient-to-b from-white/0 via-white/55 to-white/0 py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-6 flex items-end justify-between">
              <h2 className="font-display text-3xl font-bold text-foreground">Les guides pas à pas</h2>
              <Link href="/guides" className="flex items-center gap-1 text-sm font-bold text-link hover:underline">
                Tous les guides
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {guides.slice(0, 3).map((guide) => (
                <GuideCard key={guide.slug} guide={guide} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-4 rounded-xl border-2 border-primary bg-white/75 p-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">Un sujet que tu aimerais voir traité ?</h2>
            <p className="mt-1 text-muted-foreground">
              Aide, règle, outil, question de chantier : écris-nous, on lit tout.
            </p>
          </div>
          <Link
            href="/contact"
            className="shrink-0 rounded-lg bg-primary px-5 py-3 text-sm font-extrabold text-primary-foreground hover:opacity-90"
          >
            Proposer un sujet
          </Link>
        </div>
      </section>
    </main>
  )
}
