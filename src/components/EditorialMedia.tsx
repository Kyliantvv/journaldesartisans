import Image from 'next/image'
import { CoverArt } from './CoverArt'
import type { LucideIcon } from 'lucide-react'

/**
 * The article's photo when its front matter names one, otherwise the rubrique
 * placeholder. Photos live under /public so next/image can optimise them.
 */
export function EditorialMedia({
  image,
  alt,
  Icon,
  color,
  className = '',
  sizes,
  priority = false,
}: {
  image?: string
  alt?: string
  Icon?: LucideIcon
  color?: { soft: string; text: string }
  className?: string
  sizes: string
  priority?: boolean
}) {
  if (image && image.startsWith('/')) {
    return (
      <div className={`relative overflow-hidden bg-muted ${className}`}>
        <Image src={image} alt={alt ?? ''} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    )
  }
  return <CoverArt Icon={Icon} color={color} className={className} />
}
