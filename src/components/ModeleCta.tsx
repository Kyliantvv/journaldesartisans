import Link from 'next/link'
import { FileDown } from 'lucide-react'
import { MODELES_PATH, type Modele } from '@/lib/modeles'

/** Encadré qui propose le modèle lié, au bas d'un article. */
export function ModeleCta({ modele, className = '' }: { modele: Modele; className?: string }) {
  return (
    <aside className={`flex flex-col gap-4 rounded-xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center ${className}`}>
      <FileDown className="h-9 w-9 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
      <div className="flex-1">
        <p className="font-display text-xl font-bold">{modele.name} à télécharger</p>
        <p className="mt-1 text-[15px] text-slate-300">Gratuit, sans inscription, avec les mentions déjà prévues.</p>
      </div>
      <Link
        href={`${MODELES_PATH}/${modele.slug}`}
        className="shrink-0 rounded-lg bg-accent px-5 py-3 text-center text-sm font-extrabold text-accent-foreground transition-opacity hover:opacity-90"
      >
        Voir le modèle
      </Link>
    </aside>
  )
}
