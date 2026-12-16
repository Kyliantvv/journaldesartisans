import { Megaphone } from 'lucide-react'

/**
 * Visible advertising mention required by French law (LCEN art. 20,
 * Code de la consommation L121-3): a paid placement must be identifiable
 * as such, and so must the company behind it.
 */
export function SponsoredLabel({ text = 'Partenaire', className = '' }: { text?: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-amber-900 ${className}`}
    >
      <Megaphone className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
      {text}
    </span>
  )
}
