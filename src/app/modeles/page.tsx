import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { ModeleCard } from '@/components/ModeleCard'
import { formatDate } from '@/lib/format'
import { MODELES, MODELES_CHECKED_AT, MODELES_PATH } from '@/lib/modeles'
import { SITE_URL } from '@/lib/site'

const TITLE = 'Modèles de documents gratuits pour artisans'
const SEO_TITLE = 'Modèles gratuits artisan : devis, facture, relance, PV'
const DESCRIPTION =
  'Devis, facture, lettres de relance et procès-verbal de réception à télécharger gratuitement, sans inscription. Mentions vérifiées sur les sources officielles.'

export const metadata: Metadata = {
  title: { absolute: SEO_TITLE },
  description: DESCRIPTION,
  alternates: { canonical: MODELES_PATH },
  openGraph: { url: MODELES_PATH, title: SEO_TITLE, description: DESCRIPTION },
  twitter: { card: 'summary_large_image', title: SEO_TITLE, description: DESCRIPTION },
}

export default function ModelesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: TITLE,
          itemListElement: MODELES.map((m, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: m.name,
            url: `${SITE_URL}${MODELES_PATH}/${m.slug}`,
          })),
        }}
      />
      <Breadcrumbs items={[{ name: 'Outils', href: '/outils' }, { name: 'Modèles' }]} />
      <div className="mb-10 mt-4">
        <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">{TITLE}</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Du devis à la fin du chantier : télécharge, remplis, envoie. C&apos;est gratuit et sans inscription. Les
          mentions ont été vérifiées sur les sources officielles le {formatDate(MODELES_CHECKED_AT)}.
        </p>
      </div>
      <h2 className="sr-only">Tous les modèles</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        {MODELES.map((m) => (
          <ModeleCard key={m.slug} modele={m} />
        ))}
      </div>
    </main>
  )
}
