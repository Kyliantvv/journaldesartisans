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
