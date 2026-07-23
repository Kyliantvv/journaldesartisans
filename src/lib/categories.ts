import { Banknote, Laptop, HardHat, Megaphone, Newspaper, type LucideIcon } from 'lucide-react'

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  'aides-etat': Banknote,
  digitalisation: Laptop,
  reglementation: HardHat,
  marketing: Megaphone,
}

export function getCategoryIcon(category: string): LucideIcon {
  return CATEGORY_ICONS[category] ?? Newspaper
}
