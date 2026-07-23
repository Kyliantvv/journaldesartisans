import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CoverArt } from './CoverArt'
import { getCategoryIcon } from '@/lib/categories'
import type { Post } from '@/lib/content'

export function ArticleCard({ post }: { post: Pick<Post, 'slug' | 'title' | 'excerpt' | 'category'> }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="hard-shadow hard-press group flex flex-col border-2 border-border bg-card"
    >
      <CoverArt seed={post.slug} Icon={getCategoryIcon(post.category)} className="h-40 w-full" />
      <div className="flex flex-1 flex-col gap-2 p-5">
        {post.category && (
          <span className="w-fit border-2 border-border bg-accent px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-accent-foreground">
            {post.category.replace(/-/g, ' ')}
          </span>
        )}
        <h3 className="font-display text-lg font-bold leading-snug text-foreground">{post.title}</h3>
        {post.excerpt && <p className="text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>}
        <span className="mt-auto flex items-center gap-1 text-sm font-bold uppercase text-primary">
          Lire l&apos;article
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2.5} />
        </span>
      </div>
    </Link>
  )
}
