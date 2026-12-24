import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { PartnerCard } from '@/components/PartnerCard'
import { PartnerCta } from '@/components/PartnerCta'
import { SponsoredLabel } from '@/components/SponsoredLabel'
import { getAllPartners, getRealPartners, getSectorLabel, PARTNER_SECTORS, SHOW_DEMO_PARTNERS } from '@/lib/partners'
import { shareMetadata } from '@/lib/metadata'

const TITLE = 'Partenaires : des entreprises utiles aux artisans'
const DESCRIPTION =
  "Fournisseurs, assureurs, banques, logiciels, outillage : les entreprises partenaires du Journal des Artisans. Contenus sponsorisés, signalés comme tels."

export function generateMetadata(): Metadata {
  // Hidden from search engines until the first real partner is online.
  const isEmpty = getRealPartners().length === 0
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: '/partenaires' },
    ...shareMetadata({ path: '/partenaires', title: TITLE, description: DESCRIPTION }),
    ...(isEmpty && { robots: { index: false, follow: false } }),
  }
}

export default function PartenairesPage() {
  const partners = getAllPartners()
  const sectors = Object.keys(PARTNER_SECTORS).filter((s) => partners.some((p) => p.sector === s))

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: 'Partenaires' }]} />
      <div className="mb-10 mt-4 max-w-3xl">
        <SponsoredLabel text="Espace partenaires · contenu sponsorisé" />
        <h1 className="mt-4 font-display text-3xl font-bold text-foreground sm:text-4xl">Nos partenaires</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
          Des entreprises qui travaillent pour les artisans : matériaux, outillage, assurance, banque, logiciels. Elles
          paient pour être présentées ici. Cette rubrique est séparée des articles de la rédaction, qui restent
          indépendants.{' '}
          <Link href="/partenaires/comment-ca-marche" className="font-bold text-link hover:underline">
            Comment ça marche
          </Link>
        </p>
      </div>

      {SHOW_DEMO_PARTNERS && (
        <p className="mb-8 rounded-lg border border-dashed border-slate-400 bg-slate-100 px-4 py-3 text-sm text-slate-700">
          <strong>Aperçu sur ton ordinateur uniquement.</strong> Les fiches marquées « Exemple » sont fictives : elles
          ne s&apos;affichent pas sur le vrai site, où la rubrique reste cachée tant qu&apos;il n&apos;y a pas de vrai
          partenaire.
        </p>
      )}

      {partners.length === 0 ? (
        <div className="mb-12 rounded-xl border border-dashed border-border bg-white px-6 py-10 text-center">
          <p className="font-display text-xl font-bold text-foreground">Les premiers partenaires arrivent bientôt.</p>
          <p className="mt-2 text-muted-foreground">
            En attendant, retrouve nos{' '}
            <Link href="/blog" className="font-bold text-link hover:underline">
              articles
            </Link>{' '}
            et nos{' '}
            <Link href="/guides" className="font-bold text-link hover:underline">
              guides
            </Link>
            .
          </p>
        </div>
      ) : (
        sectors.map((sector) => (
          <section key={sector} className="mb-12">
            <h2 className="mb-4 font-display text-2xl font-bold text-foreground">{getSectorLabel(sector)}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {partners
                .filter((p) => p.sector === sector)
                .map((p) => (
                  <PartnerCard key={p.slug} partner={p} />
                ))}
            </div>
          </section>
        ))
      )}

      <PartnerCta />
    </main>
  )
}
