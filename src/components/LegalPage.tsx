import { Breadcrumbs } from '@/components/Breadcrumbs'
import { formatDate } from '@/lib/format'

/** Shared shell for the legal and privacy pages. */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string
  updated: string
  children: React.ReactNode
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: title }]} />
      <h1 className="mt-6 font-display text-3xl font-bold text-foreground sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Dernière mise à jour : {formatDate(updated)}</p>
      <div className="prose prose-slate mt-8 max-w-none prose-headings:font-display prose-h2:mt-10 prose-h2:text-2xl prose-a:text-link">
        {children}
      </div>
    </main>
  )
}
