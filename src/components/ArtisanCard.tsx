import Link from 'next/link'
import { MapPin } from 'lucide-react'
import { getMetierIcon } from '@/lib/metiers'
import { Icon } from '@/components/Icon'
import type { Artisan } from '@/lib/content'

export function ArtisanCard({ artisan }: { artisan: Pick<Artisan, 'slug' | 'name' | 'metier' | 'region' | 'ville'> }) {
  return (
    <Link
      href={`/annuaire/fiche/${artisan.slug}`}
      className="hard-shadow hard-press group flex items-center gap-4 border-2 border-border bg-card p-4"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-border bg-accent text-accent-foreground">
        <Icon icon={getMetierIcon(artisan.metier)} className="h-6 w-6" strokeWidth={2} />
      </div>
      <div className="min-w-0">
        <p className="truncate font-display font-bold text-foreground group-hover:text-primary">{artisan.name}</p>
        <p className="truncate text-sm font-medium capitalize text-muted-foreground">{artisan.metier}</p>
        <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          {artisan.ville ? `${artisan.ville}, ` : ''}
          {artisan.region}
        </p>
      </div>
    </Link>
  )
}
