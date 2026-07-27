import Link from 'next/link'
import { Icon } from '@/components/Icon'
import { CATEGORY_SLUGS, getCategoryIcon, getCategoryLabel } from '@/lib/categories'

/**
 * Sibling links across every editorial category. Rendered on /blog and on each
 * category page so the four hubs are reachable in one click from anywhere in
 * the editorial section.
 */
export function CategoryNav({ activeSlug }: { activeSlug?: string }) {
  return (
    <nav aria-label="Catégories" className="flex flex-wrap gap-3">
      {CATEGORY_SLUGS.map((slug) => {
        const isActive = slug === activeSlug
        return (
          <Link
            key={slug}
            href={`/categorie/${slug}`}
            aria-current={isActive ? 'page' : undefined}
            className={`hard-shadow-sm hard-press inline-flex items-center gap-2 border-2 border-border px-3 py-1.5 text-xs font-bold uppercase tracking-wide ${
              isActive ? 'bg-primary text-primary-foreground' : 'bg-card text-foreground'
            }`}
          >
            <Icon icon={getCategoryIcon(slug)} className="h-3.5 w-3.5" strokeWidth={2.5} />
            {getCategoryLabel(slug)}
          </Link>
        )
      })}
    </nav>
  )
}
