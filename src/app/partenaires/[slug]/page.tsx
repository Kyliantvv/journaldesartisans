import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { PartnerCard, PartnerLogo } from '@/components/PartnerCard'
import { PartnerCta } from '@/components/PartnerCta'
import { DemoLabel, SponsoredLabel } from '@/components/SponsoredLabel'
import { getAllPartners, getPartnerBySlug, getSectorLabel, SPONSORED_REL } from '@/lib/partners'
import { PROSE_CLASSES } from '@/lib/prose'
import { shareMetadata } from '@/lib/metadata'

export const dynamicParams = false

export async function generateStaticParams() {
  return getAllPartners().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const partner = await getPartnerBySlug(slug)
  if (!partner) return {}
  const title = `${partner.name} : partenaire du Journal des Artisans`
  const description = partner.excerpt || `${partner.name}, ${getSectorLabel(partner.sector).toLowerCase()} pour les artisans.`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/partenaires/${slug}` },
    ...shareMetadata({ path: `/partenaires/${slug}`, title, description }),
    ...(partner.demo && { robots: { index: false, follow: false } }),
  }
}

export default async function PartnerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const partner = await getPartnerBySlug(slug)
  if (!partner) notFound()
  const others = getAllPartners()
    .filter((p) => p.slug !== partner.slug)
    .sort((a, b) => Number(b.sector === partner.sector) - Number(a.sector === partner.sector))
    .slice(0, 3)

  return (
    <main>
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Breadcrumbs items={[{ name: 'Partenaires', href: '/partenaires' }, { name: partner.name }]} />

        <p className="mt-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <strong>Contenu sponsorisé.</strong> Cette présentation est publiée dans le cadre d&apos;un partenariat
          commercial avec <strong>{partner.name}</strong>. Elle ne fait pas partie des articles de la rédaction.{' '}
          <Link href="/partenaires/comment-ca-marche" className="font-bold underline underline-offset-2">
            En savoir plus
          </Link>
        </p>

        <div className="mt-8 flex items-center gap-4">
          <PartnerLogo partner={partner} size={72} />
          <div>
            <SponsoredLabel />
            {partner.demo && <DemoLabel className="ml-2" />}
            <p className="mt-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {getSectorLabel(partner.sector)}
            </p>
          </div>
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold leading-tight text-foreground sm:text-[2.6rem]">
          {partner.name}
        </h1>
        {partner.excerpt && <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{partner.excerpt}</p>}

        <a
          href={partner.website}
          rel={SPONSORED_REL}
          target="_blank"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:opacity-90"
        >
          {partner.ctaLabel ?? `Visiter le site de ${partner.name}`}
          <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        </a>

        <div className={PROSE_CLASSES} dangerouslySetInnerHTML={{ __html: partner.html }} />

        {others.length > 0 && (
          <aside className="mt-12 border-t border-border pt-8">
            <h2 className="mb-4 font-display text-2xl font-bold text-foreground">Autres partenaires</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {others.map((p) => (
                <PartnerCard key={p.slug} partner={p} />
              ))}
            </div>
          </aside>
        )}
      </article>
      <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <PartnerCta />
      </div>
    </main>
  )
}
