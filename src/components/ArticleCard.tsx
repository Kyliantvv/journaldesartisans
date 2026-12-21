import Link from 'next/link'
import { EditorialMedia } from './EditorialMedia'
import { CategoryLabel } from './CategoryLabel'
import { getCategoryColor, getCategoryIcon, getCategoryLabel } from '@/lib/categories'
import { readingTime } from '@/lib/format'
import type { Post } from '@/lib/content'

type CardPost = Pick<Post, 'slug' | 'title' | 'excerpt' | 'category' | 'html' | 'image' | 'imageAlt'>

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
          {readingTime(post.html)} min de lecture
        </p>
      </div>
    </Link>
  )
}

/** Compact white tile with a small photo, for secondary articles laid out in a grid. */
export function ArticleTile({ post }: { post: CardPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="hard-shadow hard-press group flex items-start gap-4 border border-border bg-card p-4"
    >
      <EditorialMedia
        image={post.image}
        alt={post.imageAlt}
        Icon={getCategoryIcon(post.category)}
        color={getCategoryColor(post.category)}
        className="h-24 w-24 shrink-0 rounded-lg"
        sizes="96px"
      />
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide" style={{ color: getCategoryColor(post.category).text }}>
          {getCategoryLabel(post.category)}
        </p>
        <h3 className="mt-1.5 font-display text-base font-semibold leading-snug text-foreground group-hover:text-link">
          {post.title}
        </h3>
        <p className="mt-1.5 text-sm text-muted-foreground">{readingTime(post.html)} min de lecture</p>
      </div>
    </Link>
  )
}
