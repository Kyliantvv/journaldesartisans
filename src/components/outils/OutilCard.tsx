import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Outil } from '@/lib/outils'

export function OutilCard({ outil }: { outil: Outil }) {
  const Icon = outil.icon
  return (
    <Link
      href={`/outils/${outil.slug}`}
      className="hard-shadow hard-press group flex flex-col border border-border bg-card p-6"
    >
      <div className="flex items-center gap-3">
        <span
          className="flex h-11 w-11 items-center justify-center rounded-lg"
          style={{ background: outil.couleur.soft, color: outil.couleur.text }}
        >
          <Icon className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
        </span>
        <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: outil.couleur.text }}>
          {outil.type}
        </span>
      </div>
      <h2 className="mt-5 font-display text-xl font-bold leading-snug text-foreground group-hover:text-link">
        {outil.titre}
      </h2>
      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted-foreground">{outil.description}</p>
      <span className="mt-5 flex items-center gap-1.5 text-sm font-bold text-link">
        Ouvrir l&apos;outil
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2.5} aria-hidden="true" />
      </span>
    </Link>
  )
}
