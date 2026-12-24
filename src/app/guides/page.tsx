import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllGuides } from '@/lib/content'
import { GuideCard } from '@/components/GuideCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { CategoryNav } from '@/components/CategoryNav'
import { shareMetadata } from '@/lib/metadata'

const TITLE = 'Guides pour artisans : RGE, digitalisation, gestion'
const DESCRIPTION =
  "Nos guides complets pour les artisans : obtenir le label RGE, digitaliser son activité, gérer ses devis et sa visibilité en ligne, étape par étape."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/guides' },
  ...shareMetadata({ path: '/guides', title: TITLE, description: DESCRIPTION }),
}

export default async function GuidesPage() {
  const guides = await getAllGuides()

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: 'Guides' }]} />
      <div className="mb-10 mt-4">
        <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">Guides</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Des guides complets pour approfondir un sujet en profondeur. Pour l&apos;actualité au fil
          de l&apos;eau, direction le{' '}
          <Link href="/blog" className="font-bold text-link hover:underline">
            blog
          </Link>
          .
        </p>
      </div>
      {guides.length === 0 ? (
        <p className="text-muted-foreground">Aucun guide publié pour le moment.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          <h2 className="sr-only">Liste des guides</h2>
          {guides.map((guide) => (
            <GuideCard key={guide.slug} guide={guide} />
          ))}
        </div>
      )}

      <section className="mt-16 border-t border-border pt-10">
        <h2 className="mb-6 font-display text-2xl font-bold text-foreground">
          Explorer par thématique
        </h2>
        <CategoryNav />
      </section>
    </main>
  )
}
