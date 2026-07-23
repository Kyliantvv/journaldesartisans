import type { LucideIcon } from 'lucide-react'

export function Icon({
  icon: IconComponent,
  className,
  strokeWidth,
}: {
  icon: LucideIcon
  className?: string
  strokeWidth?: number
}) {
  return <IconComponent className={className} strokeWidth={strokeWidth} />
}
