import { getAllPosts } from '@/lib/content'
import { getCategoryLabel } from '@/lib/categories'
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site'

export const dynamic = 'force-static'

function escape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** RSS 2.0 feed of the latest articles, for feed readers and aggregators. */
export async function GET() {
  const posts = (await getAllPosts()).slice(0, 30)
  const items = posts
    .map((post) => {
      const url = `${SITE_URL}/blog/${post.slug}`
      const date = post.publishedAt ? new Date(post.publishedAt).toUTCString() : undefined
      return [
        '    <item>',
        `      <title>${escape(post.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        date ? `      <pubDate>${date}</pubDate>` : '',
        `      <category>${escape(getCategoryLabel(post.category))}</category>`,
        post.excerpt ? `      <description>${escape(post.excerpt)}</description>` : '',
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n')
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(SITE_NAME)}</title>
    <link>${SITE_URL}</link>
    <description>${escape(SITE_DESCRIPTION)}</description>
    <language>fr-FR</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
