import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { JsonLd } from '@/components/JsonLd'
import { SITE_URL } from '@/lib/site'

export type Crumb = {
  name: string
  /** Absolute path. Omitted on the last crumb, which is the current page. */
  href?: string
}

/**
 * Renders the trail plus its BreadcrumbList markup. Always prefixed with the
 * homepage so every page carries at least one link back up the tree.
 */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const trail: Crumb[] = [{ name: 'Accueil', href: '/' }, ...items]

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: trail.map((crumb, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: crumb.name,
            ...(crumb.href ? { item: `${SITE_URL}${crumb.href === '/' ? '' : crumb.href}` } : {}),
          })),
        }}
      />
      <nav aria-label="Fil d'Ariane">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
          {trail.map((crumb, index) => (
            <li key={crumb.name} className="flex min-w-0 items-center gap-1">
              {index > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />}
              {crumb.href ? (
                <Link href={crumb.href} className="hover:text-link">
                  {crumb.name}
                </Link>
              ) : (
                <span className="max-w-[14rem] truncate text-foreground sm:max-w-sm" aria-current="page">
                  {crumb.name}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
