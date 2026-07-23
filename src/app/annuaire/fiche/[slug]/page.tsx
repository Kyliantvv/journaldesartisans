import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { Globe, MapPin, Phone } from 'lucide-react'
import { getAllArtisans, getArtisanBySlug } from '@/lib/content'
import { JsonLd } from '@/components/JsonLd'
import { Icon } from '@/components/Icon'
import { getMetierIcon } from '@/lib/metiers'

export async function generateStaticParams() {
  return getAllArtisans().map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const artisan = getArtisanBySlug(slug)
  if (!artisan) return {}
  const title = `${artisan.name} — ${artisan.metier} ${artisan.ville ?? artisan.region}`
  return {
    title,
    description: artisan.description,
    alternates: { canonical: `/annuaire/fiche/${slug}` },
    openGraph: { type: 'profile', title, description: artisan.description },
    twitter: { card: 'summary', title, description: artisan.description },
  }
}

export default async function ArtisanPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const artisan = getArtisanBySlug(slug)
  if (!artisan) notFound()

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
      <div className="flex items-start gap-5">
        <span className="hard-shadow flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-border bg-accent text-accent-foreground">
          <Icon icon={getMetierIcon(artisan.metier)} className="h-8 w-8" strokeWidth={2} />
        </span>
        <div>
          <h1 className="font-display text-3xl font-black uppercase text-foreground sm:text-4xl">{artisan.name}</h1>
          <p className="mt-2 flex items-center gap-1.5 font-medium text-muted-foreground">
            <span className="capitalize">{artisan.metier}</span>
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
    </main>
  )
}
