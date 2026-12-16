import Link from 'next/link'
import { getCategoryColor, getCategoryLabel } from '@/lib/categories'

/** Small coloured rubrique label, optionally linking to the rubrique page. */
export function CategoryLabel({ slug, link = false }: { slug: string; link?: boolean }) {
  const color = getCategoryColor(slug)
  const className =
    'inline-block w-fit rounded-md px-2.5 py-1 text-xs font-bold uppercase tracking-wide'
  const style = { background: color.soft, color: color.text }
  if (link) {
    return (
      <Link href={`/categorie/${slug}`} className={className} style={style}>
        {getCategoryLabel(slug)}
      </Link>
    )
  }
  return (
    <span className={className} style={style}>
      {getCategoryLabel(slug)}
    </span>
  )
}
