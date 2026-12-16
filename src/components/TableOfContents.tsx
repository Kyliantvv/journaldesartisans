import type { TocItem } from '@/lib/content'

/** « Au sommaire » box built from the article's h2 headings. */
export function TableOfContents({ items }: { items: TocItem[] }) {
  if (items.length < 3) return null
  return (
    <nav aria-label="Sommaire" className="mt-8 rounded-lg border border-border bg-muted/60 p-5">
      <p className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground">Au sommaire</p>
      <ol className="mt-3 space-y-1.5 text-[15px]">
        {items.map((item, i) => (
          <li key={item.id} className="flex gap-2">
            <span className="font-bold text-muted-foreground">{i + 1}.</span>
            <a href={`#${item.id}`} className="text-foreground hover:text-link hover:underline">
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
