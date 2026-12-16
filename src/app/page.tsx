import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BadgeCheck, BookOpen, Users } from 'lucide-react'
import { getAllPosts, getAllGuides, getAllArtisans } from '@/lib/content'
import { ArticleCard } from '@/components/ArticleCard'
import { GuideCard } from '@/components/GuideCard'
import { ArtisanCard } from '@/components/ArtisanCard'
import { CategoryNav } from '@/components/CategoryNav'
import { Icon } from '@/components/Icon'
import { getMetierIcon } from '@/lib/metiers'
import { getRegionMetierPairs } from '@/lib/content'
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site'

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} : conseils, aides et digitalisation` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    url: '/',
    title: `${SITE_NAME} : conseils, aides et digitalisation`,
    description: SITE_DESCRIPTION,
  },
}

export default async function Home() {
  const [posts, guides] = await Promise.all([getAllPosts(), getAllGuides()])
  const artisans = getAllArtisans()
  const regionMetiers = getRegionMetierPairs()
  const latestPosts = posts.slice(0, 6)
  const featuredGuides = guides.slice(0, 2)
  const featuredArtisans = artisans.slice(0, 3)

  return (
    <main>
      <section className="relative overflow-hidden border-b-2 border-border bg-accent">
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.4]" preserveAspectRatio="xMidYMid slice">
          <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#141414" strokeWidth="1" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <span className="hard-shadow-sm inline-flex items-center gap-1.5 border-2 border-border bg-card px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-foreground">
              <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.5} />
              Le média des artisans français
            </span>
            <h1 className="mt-6 font-display text-4xl font-black uppercase leading-[0.95] tracking-tight text-foreground sm:text-6xl">
              Conseils, aides et digitalisation pour faire grandir votre activité
            </h1>
            <p className="mt-6 max-w-xl text-lg font-medium text-foreground/80">
              Le Journal des Artisans accompagne menuisiers, plombiers, maçons, électriciens et
              peintres avec des articles pratiques, et des guides complets pour
              gagner du temps et développer ton activité.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/blog"
                className="hard-shadow hard-press inline-flex items-center gap-2 border-2 border-border bg-primary px-6 py-3 text-sm font-bold uppercase text-primary-foreground"
              >
                Lire les articles
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
              </Link>
              {artisans.length > 0 && (
                <Link
                  href="/annuaire"
                  className="hard-shadow hard-press inline-flex items-center gap-2 border-2 border-border bg-card px-6 py-3 text-sm font-bold uppercase text-foreground"
                >
                  Voir l&apos;annuaire
                </Link>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="hard-shadow col-span-2 flex items-center gap-4 border-2 border-border bg-card p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-border bg-secondary text-secondary-foreground">
                <BookOpen className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <div>
                <p className="font-display text-2xl font-black text-foreground">{guides.length + posts.length}</p>
                <p className="text-sm font-medium text-muted-foreground">contenus publiés</p>
              </div>
            </div>
{artisans.length > 0 && (
            <div className="hard-shadow col-span-2 flex items-center gap-4 border-2 border-border bg-card p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-border bg-primary text-primary-foreground">
                <Users className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <div>
                <p className="font-display text-2xl font-black text-foreground">{artisans.length}</p>
                <p className="text-sm font-medium text-muted-foreground">artisans référencés</p>
              </div>
            </div>
            )}
          </div>
        </div>
      </section>

      <section className="border-b-2 border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <h2 className="mb-4 font-display text-sm font-black uppercase tracking-wide text-muted-foreground">
            Explorer par thématique
          </h2>
          <CategoryNav />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-display text-2xl font-black uppercase text-foreground">Derniers articles</h2>
          <Link href="/blog" className="flex items-center gap-1 text-sm font-bold uppercase text-primary hover:underline">
            Tout voir
            <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
          </Link>
        </div>
        {latestPosts.length === 0 ? (
          <p className="text-muted-foreground">Aucun article publié pour le moment.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post) => (
              <ArticleCard key={post.slug} post={post} />
            ))}
          </div>
        )}
      </section>

      {featuredGuides.length > 0 && (
        <section className="border-t-2 border-border bg-muted">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="mb-8 flex items-end justify-between">
              <h2 className="font-display text-2xl font-black uppercase text-foreground">Guides complets</h2>
              <Link href="/guides" className="flex items-center gap-1 text-sm font-bold uppercase text-primary hover:underline">
                Tout voir
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {featuredGuides.map((guide) => (
                <GuideCard key={guide.slug} guide={guide} />
              ))}
            </div>
          </div>
        </section>
      )}

      {featuredArtisans.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-8 flex items-end justify-between">
            <h2 className="font-display text-2xl font-black uppercase text-foreground">Artisans à l&apos;honneur</h2>
            <Link href="/annuaire" className="flex items-center gap-1 text-sm font-bold uppercase text-primary hover:underline">
              Voir l&apos;annuaire
              <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {featuredArtisans.map((artisan) => (
              <ArtisanCard key={artisan.slug} artisan={artisan} />
            ))}
          </div>
          {regionMetiers.length > 0 && (
            <div className="mt-8">
              <p className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">
                Recherches fréquentes
              </p>
              <div className="flex flex-wrap gap-3">
                {regionMetiers.map(({ region, metier }) => (
                  <Link
                    key={`${region}-${metier}`}
                    href={`/annuaire/${encodeURIComponent(region)}/${encodeURIComponent(metier)}`}
                    className="hard-shadow-sm hard-press inline-flex items-center gap-2 border-2 border-border bg-card px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-foreground"
                  >
                    <Icon icon={getMetierIcon(metier)} className="h-3.5 w-3.5" strokeWidth={2.5} />
                    {metier} en {region}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  )
}
