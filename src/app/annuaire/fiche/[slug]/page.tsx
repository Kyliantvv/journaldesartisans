import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Globe, MapPin, Phone } from 'lucide-react'
import { getAllArtisans, getArtisanBySlug, getRelatedArtisans } from '@/lib/content'
import { JsonLd } from '@/components/JsonLd'
import { Icon } from '@/components/Icon'
import { ArtisanCard } from '@/components/ArtisanCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { getMetierIcon } from '@/lib/metiers'

export async function generateStaticParams() {
  return getAllArtisans().map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const artisan = getArtisanBySlug(slug)
  if (!artisan) return {}
  const lieu = artisan.ville ?? artisan.region
  const metier = artisan.metier.charAt(0).toUpperCase() + artisan.metier.slice(1)
  const title = `${artisan.name} — ${metier} à ${lieu}`
  const description =
    artisan.description ??
    `${artisan.name}, ${artisan.metier} à ${lieu} (${artisan.region}). Coordonnées et présentation sur l'annuaire du Journal des Artisans.`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/annuaire/fiche/${slug}` },
    openGraph: { type: 'profile', url: `/annuaire/fiche/${slug}`, title, description },
    twitter: { card: 'summary', title, description },
  }
}

export default async function ArtisanPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const artisan = getArtisanBySlug(slug)
  if (!artisan) notFound()

  const relatedArtisans = getRelatedArtisans(artisan, 3)
  const listingHref = `/annuaire/${encodeURIComponent(artisan.region)}/${encodeURIComponent(artisan.metier)}`

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'LocalBusiness',
          name: artisan.name,
          description: artisan.description,
          areaServed: artisan.region,
          address: artisan.ville ? { '@type': 'PostalAddress', addressLocality: artisan.ville, addressRegion: artisan.region } : undefined,
          telephone: artisan.phone,
          url: artisan.website,
        }}
      />
      <Breadcrumbs
        items={[
          { name: 'Annuaire', href: '/annuaire' },
          { name: `${artisan.metier} en ${artisan.region}`, href: listingHref },
          { name: artisan.name },
        ]}
      />
      <div className="mt-6 flex items-start gap-5">
        <span className="hard-shadow flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-border bg-accent text-accent-foreground">
          <Icon icon={getMetierIcon(artisan.metier)} className="h-8 w-8" strokeWidth={2} />
        </span>
        <div>
          <h1 className="font-display text-3xl font-black uppercase text-foreground sm:text-4xl">{artisan.name}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-1.5 font-medium text-muted-foreground">
            <Link href={listingHref} className="capitalize font-bold text-primary hover:underline">
              {artisan.metier}
            </Link>
            <span aria-hidden="true">·</span>
            <MapPin className="h-4 w-4" strokeWidth={2} />
            {artisan.ville ? `${artisan.ville}, ` : ''}
            {artisan.region}
          </p>
        </div>
      </div>

      {artisan.description && (
        <p className="mt-8 max-w-2xl text-foreground/90 leading-relaxed">{artisan.description}</p>
      )}

      <div className="hard-shadow mt-8 flex flex-col gap-3 border-2 border-border bg-card p-5 text-sm sm:flex-row sm:gap-8">
        {artisan.phone && (
          <p className="flex items-center gap-2 font-medium text-foreground">
            <Phone className="h-4 w-4 text-primary" strokeWidth={2} />
            {artisan.phone}
          </p>
        )}
        {artisan.website && (
          <a
            href={artisan.website}
            className="flex items-center gap-2 font-bold text-primary hover:underline"
            rel="noopener noreferrer"
            target="_blank"
          >
            <Globe className="h-4 w-4" strokeWidth={2} />
            {artisan.website.replace(/^https?:\/\//, '')}
          </a>
        )}
      </div>

      <Link
        href={listingHref}
        className="mt-8 inline-flex items-center gap-1.5 text-sm font-bold uppercase text-primary hover:underline"
      >
        Voir tous les {artisan.metier}s en {artisan.region}
        <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
      </Link>

      {relatedArtisans.length > 0 && (
        <section className="mt-12 border-t-2 border-border pt-8">
          <h2 className="mb-4 font-display text-xl font-black uppercase text-foreground">
            Autres artisans de l&apos;annuaire
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {relatedArtisans.map((a) => (
              <ArtisanCard key={a.slug} artisan={a} />
            ))}
          </div>
        </section>
      )}

      <p className="mt-12 text-sm font-medium text-muted-foreground">
        Vous êtes artisan et souhaitez figurer dans l&apos;
        <Link href="/annuaire" className="font-bold text-primary hover:underline">
          annuaire
        </Link>{' '}
        ?{' '}
        <Link href="/contact" className="font-bold text-primary hover:underline">
          Contactez la rédaction
        </Link>
        .
      </p>
    </main>
  )
}
