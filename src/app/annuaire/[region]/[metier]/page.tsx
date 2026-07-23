import type { Metadata } from 'next'
import { getAllArtisans, getArtisansByRegionMetier } from '@/lib/content'
import { ArtisanCard } from '@/components/ArtisanCard'
import { Icon } from '@/components/Icon'
import { getMetierIcon } from '@/lib/metiers'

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
  return {
    title: `${metier} en ${region}`,
    description: `Trouvez un ${metier} en ${region} sur le Journal des Artisans.`,
    alternates: { canonical: `/annuaire/${encodeURIComponent(region)}/${encodeURIComponent(metier)}` },
  }
}

export default async function AnnuaireRegionMetierPage({
  params,
}: {
  params: Promise<{ region: string; metier: string }>
}) {
  const { region, metier } = await params
  const artisans = getArtisansByRegionMetier(region, metier)

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-10 flex items-center gap-3">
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
    </main>
  )
}
