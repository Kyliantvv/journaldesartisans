import { getCoverBlock } from '@/lib/metiers'
import type { LucideIcon } from 'lucide-react'
import { Hammer } from 'lucide-react'

export function CoverArt({
  seed,
  Icon = Hammer,
  className = '',
}: {
  seed: string
  Icon?: LucideIcon
  className?: string
}) {
  const { bg, fg } = getCoverBlock(seed)

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden ${className}`}
      style={{ background: bg }}
      aria-hidden="true"
    >
      <div
        className="absolute -right-6 -top-6 h-20 w-20 rounded-full border-2 border-border"
        style={{ background: fg === '#141414' ? '#ffffff' : '#f0c020' }}
      />
      <div
        className="relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-border"
        style={{ background: fg === '#141414' ? '#141414' : '#ffffff', color: fg === '#141414' ? '#ffffff' : bg }}
      >
        <Icon className="h-6 w-6" strokeWidth={2} />
      </div>
    </div>
  )
}
