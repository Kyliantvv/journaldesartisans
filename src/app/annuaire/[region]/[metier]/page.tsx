import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllArtisans, getArtisansByRegionMetier, getRegionMetierPairs } from '@/lib/content'
import { ArtisanCard } from '@/components/ArtisanCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { Icon } from '@/components/Icon'
import { getMetierIcon } from '@/lib/metiers'

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export async function generateStaticParams() {
  const artisans = getAllArtisans()
  const seen = new Set<string>()
  return artisans
    .map((a) => ({ region: a.region, metier: a.metier }))
    .filter(({ region, metier }) => {
      const key = `${region}|${metier}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string; metier: string }>
}): Promise<Metadata> {
  const { region, metier } = await params
  const title = `${capitalize(metier)} en ${region} : artisans référencés`
  const description = `Sélection de ${metier}s en ${region} : coordonnées, ville et spécialités. Trouvez l'artisan adapté à votre projet sur le Journal des Artisans.`
  const path = `/annuaire/${encodeURIComponent(region)}/${encodeURIComponent(metier)}`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { url: path, title, description },
  }
}

export default async function AnnuaireRegionMetierPage({
  params,
}: {
  params: Promise<{ region: string; metier: string }>
}) {
  const { region, metier } = await params
  const artisans = getArtisansByRegionMetier(region, metier)

  // Sibling listings: same metier elsewhere first, then other metiers in this
  // region. Keeps every facet page one hop from its neighbours.
  const siblings = getRegionMetierPairs().filter(
    (p) => !(p.region === region && p.metier === metier) && (p.metier === metier || p.region === region)
  )

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <Breadcrumbs
        items={[
          { name: 'Annuaire', href: '/annuaire' },
          { name: `${metier} en ${region}` },
        ]}
      />
      <div className="mb-10 mt-4 flex items-center gap-3">
        <span className="hard-shadow-sm flex h-12 w-12 items-center justify-center rounded-full border-2 border-border bg-accent text-accent-foreground">
          <Icon icon={getMetierIcon(metier)} className="h-5 w-5" strokeWidth={2.5} />
        </span>
        <h1 className="font-display text-3xl font-black uppercase capitalize text-foreground sm:text-4xl">
          {metier} en {region}
        </h1>
      </div>
      {artisans.length === 0 ? (
        <p className="text-muted-foreground">Aucun artisan trouvé pour cette recherche.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {artisans.map((a) => (
            <ArtisanCard key={a.slug} artisan={a} />
          ))}
        </div>
      )}

      {siblings.length > 0 && (
        <section className="mt-14 border-t-2 border-border pt-8">
          <h2 className="mb-4 font-display text-xl font-black uppercase text-foreground">
            Recherches proches
          </h2>
          <div className="flex flex-wrap gap-3">
            {siblings.map((p) => (
              <Link
                key={`${p.region}-${p.metier}`}
                href={`/annuaire/${encodeURIComponent(p.region)}/${encodeURIComponent(p.metier)}`}
                className="hard-shadow-sm hard-press inline-flex items-center gap-2 border-2 border-border bg-card px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-foreground"
              >
                <Icon icon={getMetierIcon(p.metier)} className="h-3.5 w-3.5" strokeWidth={2.5} />
                {p.metier} en {p.region}
              </Link>
            ))}
          </div>
        </section>
      )}

      <p className="mt-12 text-sm font-medium text-muted-foreground">
        Retour à l&apos;
        <Link href="/annuaire" className="font-bold text-primary hover:underline">
          annuaire complet
        </Link>{' '}
        ou consultez nos{' '}
        <Link href="/guides" className="font-bold text-primary hover:underline">
          guides pour artisans
        </Link>
        .
      </p>
    </main>
  )
}
