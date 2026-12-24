import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getAllPosts, getAllGuides } from '@/lib/content'
import { ArticleCard, ArticleTile } from '@/components/ArticleCard'
import { GuideCard } from '@/components/GuideCard'
import { CategoryLabel } from '@/components/CategoryLabel'
import { JsonLd } from '@/components/JsonLd'
import { EditorialMedia } from '@/components/EditorialMedia'
import { CATEGORY_SLUGS, getCategoryColor, getCategoryIcon, getCategoryLabel } from '@/lib/categories'
import { readingTime } from '@/lib/format'
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site'
import { PUBLISHER } from '@/lib/structured-data'
import { shareMetadata } from '@/lib/metadata'

const TITLE = `${SITE_NAME} : aides, réglementation et gestion pour artisans`

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
  ...shareMetadata({ path: '/', title: TITLE, description: SITE_DESCRIPTION }),
}

export default async function Home() {
  const [posts, guides] = await Promise.all([getAllPosts(), getAllGuides()])
  const [une, ...rest] = posts

  const byCategory = CATEGORY_SLUGS.map((slug) => rest.filter((p) => p.category === slug))

  // Latest article of up to four rubriques (besides the une), in editorial order.
  const leads = byCategory.flatMap((list) => list.slice(0, 1)).slice(0, 4)

  // Then a mix of the others, taking one article per rubrique in turn so none is left out.
  const remaining = byCategory.map((list) => list.filter((p) => !leads.includes(p)))
  const longest = Math.max(0, ...remaining.map((list) => list.length))
  const more = Array.from({ length: longest }, (_, i) => remaining.flatMap((list) => list.slice(i, i + 1)))
    .flat()
    .slice(0, 6)

  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_NAME,
          url: SITE_URL,
          description: SITE_DESCRIPTION,
          inLanguage: 'fr-FR',
          publisher: PUBLISHER,
        }}
      />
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
                preload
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
                Par {une.author ?? 'la rédaction'} · {readingTime(une.html)} min de lecture
              </p>
            </div>
          </section>
        )}

        {leads.length > 0 && (
          <section className="grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            <h2 className="sr-only">Les derniers articles par rubrique</h2>
            {leads.map((post) => {
              const color = getCategoryColor(post.category)
              return (
                <div key={post.slug}>
                  <Link
                    href={`/categorie/${post.category}`}
                    className="mb-4 block border-b-[3px] pb-2.5 text-sm font-extrabold uppercase tracking-wider hover:opacity-75"
                    style={{ color: color.text, borderColor: color.solid }}
                  >
                    {getCategoryLabel(post.category)}
                  </Link>
                  <ArticleCard post={post} showLabel={false} />
                </div>
              )
            })}
          </section>
        )}

        {more.length > 0 && (
          <section className="border-t border-border py-10">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="font-display text-3xl font-bold text-foreground">À lire aussi</h2>
              <Link href="/blog" className="flex shrink-0 items-center gap-1 text-sm font-bold text-link hover:underline">
                Tous les articles
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {more.map((post) => (
                <ArticleTile key={post.slug} post={post} />
              ))}
            </div>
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
