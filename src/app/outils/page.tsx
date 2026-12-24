import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { OutilCard } from '@/components/outils/OutilCard'
import { OUTILS } from '@/lib/outils'
import { SITE_URL } from '@/lib/site'

const TITLE = 'Outils gratuits pour artisans : taux horaire, acompte, TVA'
const DESCRIPTION =
  'Calculateurs gratuits pour les artisans du bâtiment : taux horaire, acompte et échéancier, TVA des travaux. Sans inscription, avec les règles à jour pour 2027.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/outils' },
  openGraph: { url: '/outils', title: TITLE, description: DESCRIPTION },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

export default function OutilsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Outils gratuits pour artisans',
          itemListElement: OUTILS.map((outil, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: outil.titre,
            url: `${SITE_URL}/outils/${outil.slug}`,
          })),
        }}
      />
      <Breadcrumbs items={[{ name: 'Outils' }]} />
      <div className="mb-10 mt-4">
        <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">Les outils gratuits pour artisans</h1>
        <p className="mt-2 max-w-2xl text-lg leading-relaxed text-foreground/80">
          Des réponses en deux minutes, sur ton téléphone ou ton ordinateur. Sans inscription, et tes chiffres restent chez
          toi.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        {OUTILS.map((outil) => (
          <OutilCard key={outil.slug} outil={outil} />
        ))}
      </div>
    </main>
  )
}
