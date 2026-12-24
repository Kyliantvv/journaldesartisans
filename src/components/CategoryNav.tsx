import Link from 'next/link'
import { CATEGORY_SLUGS, getCategoryColor, getCategoryLabel } from '@/lib/categories'

/** Coloured rubrique pills, used on /blog and on each rubrique page. */
export function CategoryNav({ activeSlug, className = '' }: { activeSlug?: string; className?: string }) {
  return (
    <nav aria-label="Choisir une rubrique" className={`flex flex-wrap gap-2 ${className}`}>
      {CATEGORY_SLUGS.map((slug) => {
        const isActive = slug === activeSlug
        const color = getCategoryColor(slug)
        return (
          <Link
            key={slug}
            href={`/categorie/${slug}`}
            aria-current={isActive ? 'page' : undefined}
            className="rounded-md px-3.5 py-2 text-sm font-bold transition-opacity hover:opacity-80"
            style={
              isActive
                ? { background: color.text, color: '#ffffff' }
                : { background: color.soft, color: color.text }
            }
          >
            {getCategoryLabel(slug)}
          </Link>
        )
      })}
    </nav>
  )
}
