import Link from 'next/link'
import { EditorialMedia } from './EditorialMedia'
import { CategoryLabel } from './CategoryLabel'
import { getCategoryColor, getCategoryIcon } from '@/lib/categories'
import { formatDate, readingTime } from '@/lib/format'
import type { Post } from '@/lib/content'

type CardPost = Pick<Post, 'slug' | 'title' | 'excerpt' | 'category' | 'publishedAt' | 'html' | 'image' | 'imageAlt'>

export function ArticleCard({ post, showLabel = true }: { post: CardPost; showLabel?: boolean }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group flex flex-col">
      <EditorialMedia
        image={post.image}
        alt={post.imageAlt}
        Icon={getCategoryIcon(post.category)}
        color={getCategoryColor(post.category)}
        className="h-40 w-full rounded-lg"
        sizes="(min-width: 1024px) 270px, (min-width: 640px) 50vw, 100vw"
      />
      <div className="mt-3 flex flex-1 flex-col gap-2">
        {showLabel && post.category && <CategoryLabel slug={post.category} />}
        <h3 className="font-display text-lg font-semibold leading-snug text-foreground group-hover:text-link">
          {post.title}
        </h3>
        <p className="text-sm text-muted-foreground">
          {[formatDate(post.publishedAt), `${readingTime(post.html)} min de lecture`].filter(Boolean).join(' · ')}
        </p>
      </div>
    </Link>
  )
}

/** Compact headline row, used under the first card of a rubrique column. */
export function ArticleRow({ post }: { post: CardPost }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group block border-t border-border py-4">
      <h3 className="font-display text-base font-semibold leading-snug text-foreground group-hover:text-link">
        {post.title}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">{readingTime(post.html)} min de lecture</p>
    </Link>
  )
}
