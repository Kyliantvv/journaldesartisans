import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'
import { CoverArt } from './CoverArt'
import type { Guide } from '@/lib/content'

export function GuideCard({ guide }: { guide: Pick<Guide, 'slug' | 'title' | 'excerpt'> }) {
  return (
    <Link
      href={`/guides/${guide.slug}`}
      className="hard-shadow hard-press group flex flex-col border-2 border-border bg-card sm:flex-row"
    >
      <CoverArt seed={guide.slug} Icon={BookOpen} className="h-40 w-full sm:h-auto sm:w-48" />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="w-fit border-2 border-border bg-secondary px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-secondary-foreground">
          Guide complet
        </span>
        <h3 className="font-display text-lg font-bold leading-snug text-foreground">{guide.title}</h3>
        {guide.excerpt && <p className="text-sm text-muted-foreground line-clamp-2">{guide.excerpt}</p>}
        <span className="mt-auto flex items-center gap-1 text-sm font-bold uppercase text-primary">
          Lire le guide
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2.5} />
        </span>
      </div>
    </Link>
  )
}
