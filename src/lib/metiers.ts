import {
  Hammer,
  Wrench,
  Paintbrush,
  Zap,
  Home as HomeIcon,
  Ruler,
  type LucideIcon,
} from 'lucide-react'

export const METIER_ICONS: Record<string, LucideIcon> = {
  menuisier: Hammer,
  plombier: Wrench,
  peintre: Paintbrush,
  électricien: Zap,
  maçon: HomeIcon,
}

export function getMetierIcon(metier: string): LucideIcon {
  return METIER_ICONS[metier.toLowerCase()] ?? Ruler
}

const COVER_BLOCKS = [
  { bg: '#d02020', fg: '#ffffff' },
  { bg: '#1040c0', fg: '#ffffff' },
  { bg: '#f0c020', fg: '#141414' },
]

export function getCoverBlock(seed: string) {
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  return COVER_BLOCKS[hash % COVER_BLOCKS.length]
}
