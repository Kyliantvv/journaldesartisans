import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { EditorialMedia } from './EditorialMedia'
import type { Guide } from '@/lib/content'

export function GuideCard({ guide }: { guide: Pick<Guide, 'slug' | 'title' | 'excerpt' | 'image' | 'imageAlt'> }) {
  return (
    <Link
      href={`/guides/${guide.slug}`}
      className="group flex flex-col rounded-lg border-t-4 border-primary bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
    >
      {guide.image && (
        <EditorialMedia
          image={guide.image}
          alt={guide.imageAlt}
          className="mb-4 h-44 w-full rounded-md"
          sizes="(min-width: 1024px) 540px, 100vw"
        />
      )}
      <span className="text-sm text-muted-foreground">Guide complet</span>
      <h3 className="mt-1 font-display text-xl font-semibold leading-snug text-foreground group-hover:text-link">
        {guide.title}
      </h3>
      {guide.excerpt && <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{guide.excerpt}</p>}
      <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-bold text-link">
        Lire le guide
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2.5} />
      </span>
    </Link>
  )
}
