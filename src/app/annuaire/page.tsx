import type { Metadata } from 'next'
import Link from 'next/link'
import { MapPin } from 'lucide-react'
import { getAllArtisans, getRegionMetierPairs } from '@/lib/content'
import { ArtisanCard } from '@/components/ArtisanCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { Icon } from '@/components/Icon'
import { getMetierIcon } from '@/lib/metiers'

const TITLE = 'Annuaire des artisans en France par métier et région'
const DESCRIPTION =
  "Trouvez un artisan de confiance près de chez vous : menuisier, plombier, maçon, électricien ou peintre, avec coordonnées et zone d'intervention."

export function generateMetadata(): Metadata {
  // An empty directory is a thin page: keep it out of search results until real listings exist.
  const isEmpty = getAllArtisans().length === 0
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: '/annuaire' },
    openGraph: { url: '/annuaire', title: TITLE, description: DESCRIPTION },
    ...(isEmpty && { robots: { index: false, follow: true } }),
  }
}

export default function AnnuairePage() {
  const artisans = getAllArtisans()
  const pairs = getRegionMetierPairs()

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <Breadcrumbs items={[{ name: 'Annuaire' }]} />
      <div className="mb-10 mt-4">
        <h1 className="font-display text-3xl font-black uppercase text-foreground sm:text-4xl">Annuaire des artisans</h1>
        <p className="mt-2 max-w-2xl font-medium text-muted-foreground">
          Trouvez un artisan de confiance près de chez vous. Vous êtes artisan et souhaitez y
          figurer ?{' '}
          <Link href="/contact" className="font-bold text-primary hover:underline">
            Écrivez-nous
          </Link>
          .
        </p>
      </div>

      {pairs.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 font-display text-xl font-black uppercase text-foreground">
            Rechercher par métier et région
          </h2>
          <div className="flex flex-wrap gap-3">
            {pairs.map(({ region, metier, count }) => (
              <Link
                key={`${region}-${metier}`}
                href={`/annuaire/${encodeURIComponent(region)}/${encodeURIComponent(metier)}`}
                className="hard-shadow-sm hard-press inline-flex items-center gap-2 border-2 border-border bg-card px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-foreground"
              >
                <Icon icon={getMetierIcon(metier)} className="h-3.5 w-3.5" strokeWidth={2.5} />
                {metier} en {region}
                <span className="text-muted-foreground">({count})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <h2 className="mb-4 font-display text-xl font-black uppercase text-foreground">
        Tous les artisans référencés
      </h2>
      {artisans.length === 0 ? (
        <p className="text-muted-foreground">
          L&apos;annuaire ouvre bientôt. Tu es artisan et tu veux y figurer ?{' '}
          <Link href="/contact" className="font-bold text-primary hover:underline">
            Écris-nous
          </Link>
          .
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {artisans.map((a) => (
            <ArtisanCard key={a.slug} artisan={a} />
          ))}
        </div>
      )}

      <p className="mt-12 flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <MapPin className="h-4 w-4 shrink-0" strokeWidth={2} />
        Besoin de conseils pour développer votre activité ? Consultez nos{' '}
        <Link href="/guides" className="font-bold text-primary hover:underline">
          guides
        </Link>{' '}
        et le{' '}
        <Link href="/blog" className="font-bold text-primary hover:underline">
          blog
        </Link>
        .
      </p>
    </main>
  )
}
