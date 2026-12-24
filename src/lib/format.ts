const NBSP = '\u00a0'

/**
 * French typography: keeps « : », « ? », « € », « % » and guillemets on the same
 * line as the word they belong to, and the groups of a number together (12 000 €).
 */
export function frenchSpacing(text: string): string {
  return text
    .replace(/ ([:;?!»%€])/g, `${NBSP}$1`)
    .replace(/« /g, `«${NBSP}`)
    .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NBSP}`)
}

/** Same as `frenchSpacing`, on the text of an HTML fragment only (tags are left untouched). */
export function frenchSpacingHtml(html: string): string {
  return html.replace(/(^|>)([^<]+)/g, (_, before: string, text: string) => before + frenchSpacing(text))
}

export function formatDate(iso?: string): string | null {
  if (!iso) return null
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Rough reading time from the rendered HTML, at ~220 words a minute. */
export function readingTime(html: string): number {
  const words = html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}
