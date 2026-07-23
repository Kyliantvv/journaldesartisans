import { getAllGuides } from '@/lib/content'
import { GuideCard } from '@/components/GuideCard'

export const metadata = {
  title: 'Guides',
  description: 'Les guides complets du Journal des Artisans.',
  alternates: { canonical: '/guides' },
}

export default async function GuidesPage() {
  const guides = await getAllGuides()

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-10">
        <h1 className="font-display text-3xl font-black uppercase text-foreground sm:text-4xl">Guides</h1>
        <p className="mt-2 font-medium text-muted-foreground">
          Des guides complets pour approfondir un sujet en profondeur.
        </p>
      </div>
      {guides.length === 0 ? (
        <p className="text-muted-foreground">Aucun guide publié pour le moment.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {guides.map((guide) => (
            <GuideCard key={guide.slug} guide={guide} />
          ))}
        </div>
      )}
    </main>
  )
}
