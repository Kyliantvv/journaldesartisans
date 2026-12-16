import { ogCard, OG_SIZE } from '@/lib/og/card'
import { getAllPosts, getPostBySlug } from '@/lib/content'
import { getCategoryColor, getCategoryLabel } from '@/lib/categories'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Article du Journal des Artisans'

export async function generateStaticParams() {
  const posts = await getAllPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  return ogCard({
    label: post ? getCategoryLabel(post.category) : undefined,
    labelColor: post ? getCategoryColor(post.category) : undefined,
    title: post?.title ?? 'Journal des Artisans',
  })
}
