import { getAllArtisans } from '@/lib/content'
import { ArtisanCard } from '@/components/ArtisanCard'

export const metadata = {
  title: 'Annuaire des artisans',
  description: "Trouvez un artisan près de chez vous.",
  alternates: { canonical: '/annuaire' },
}

export default function AnnuairePage() {
  const artisans = getAllArtisans()

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-10">
        <h1 className="font-display text-3xl font-black uppercase text-foreground sm:text-4xl">Annuaire des artisans</h1>
        <p className="mt-2 font-medium text-muted-foreground">Trouvez un artisan de confiance près de chez vous.</p>
      </div>
      {artisans.length === 0 ? (
        <p className="text-muted-foreground">Aucun artisan référencé pour le moment.</p>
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
