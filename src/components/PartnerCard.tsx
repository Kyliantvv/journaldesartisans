import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { DemoLabel, SponsoredLabel } from '@/components/SponsoredLabel'
import { getSectorLabel, SPONSORED_REL, type PartnerSummary } from '@/lib/partners'

function Initials({ name }: { name: string }) {
  const letters = name
    .split(/\s+/)
    .filter((w) => /^\p{L}/u.test(w) && w.length > 2)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('') || name.slice(0, 1).toUpperCase()
  return (
    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary font-display text-xl font-bold text-primary-foreground">
      {letters}
    </span>
  )
}

export function PartnerLogo({ partner, size = 56 }: { partner: PartnerSummary; size?: number }) {
  if (!partner.logo) return <Initials name={partner.name} />
  return (
    <Image
      src={partner.logo}
      alt={`Logo ${partner.name}`}
      width={size}
      height={size}
      className="shrink-0 rounded-xl border border-border bg-white object-contain"
    />
  )
}

export function PartnerCard({ partner }: { partner: PartnerSummary }) {
  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <PartnerLogo partner={partner} />
        <div className="flex flex-col items-end gap-1.5">
          <SponsoredLabel />
          {partner.demo && <DemoLabel />}
        </div>
      </div>
      <p className="mt-4 text-xs font-bold uppercase tracking-wide text-muted-foreground">
        {getSectorLabel(partner.sector)}
      </p>
      <h3 className="mt-1 font-display text-xl font-bold text-foreground">
        <Link href={`/partenaires/${partner.slug}`} className="hover:text-link">
          {partner.name}
        </Link>
      </h3>
      {partner.excerpt && <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted-foreground">{partner.excerpt}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-4 text-sm font-bold">
        <Link href={`/partenaires/${partner.slug}`} className="text-link hover:underline">
          Lire la présentation
        </Link>
        <a
          href={partner.website}
          rel={SPONSORED_REL}
          target="_blank"
          className="inline-flex items-center gap-1 text-foreground hover:text-link"
        >
          Site de l&apos;entreprise
          <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}
