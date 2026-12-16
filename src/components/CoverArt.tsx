import type { LucideIcon } from 'lucide-react'
import { Newspaper } from 'lucide-react'

/**
 * Placeholder visual until articles get real photos: a soft tile in the
 * rubrique colour with its icon.
 */
export function CoverArt({
  Icon = Newspaper,
  color = { soft: '#e2e8f0', text: '#0f2744' },
  className = '',
}: {
  Icon?: LucideIcon
  color?: { soft: string; text: string }
  className?: string
}) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${color.soft}, #ffffff)` }}
      aria-hidden="true"
    >
      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-40" style={{ background: color.soft }} />
      <Icon className="relative h-10 w-10" style={{ color: color.text }} strokeWidth={1.5} />
    </div>
  )
}
