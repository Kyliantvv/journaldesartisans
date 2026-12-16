import { formatDate, readingTime } from '@/lib/format'

/** Byline under an article or guide title: author, dates and reading time. */
export function EditorialByline({
  author,
  publishedAt,
  updatedAt,
  html,
}: {
  author?: string
  publishedAt?: string
  updatedAt?: string
  html: string
}) {
  const showUpdate = updatedAt && updatedAt !== publishedAt
  return (
    <p className="mt-4 text-sm text-muted-foreground">
      Par {author ?? 'la rédaction'}
      {publishedAt && (
        <>
          {' · '}Publié le <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
        </>
      )}
      {showUpdate && (
        <>
          {' · '}
          <strong className="font-semibold text-foreground">
            Mis à jour le <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>
          </strong>
        </>
      )}
      {' · '}
      {readingTime(html)} min de lecture
    </p>
  )
}
