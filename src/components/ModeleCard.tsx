import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { MODELES_PATH, type Modele } from '@/lib/modeles'

/** Carte d'un modèle à télécharger : aperçu du document, nom et formats. */
export function ModeleCard({ modele }: { modele: Modele }) {
  const formats = Array.from(new Set(modele.files.map((f) => f.format))).join(' et ')
  return (
    <Link
      href={`${MODELES_PATH}/${modele.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border-t-4 border-primary bg-card shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="relative h-52 overflow-hidden border-b border-border bg-muted px-8 pt-6">
        <Image
          src={modele.preview.src}
          alt=""
          width={modele.preview.width}
          height={modele.preview.height}
          sizes="(min-width: 640px) 460px, 85vw"
          className="mx-auto w-full max-w-md rounded-t border border-border shadow-md"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <span className="text-sm text-muted-foreground">{formats}, gratuit</span>
        <h3 className="mt-1 font-display text-xl font-semibold leading-snug text-foreground group-hover:text-link">
          {modele.name}
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{modele.intro}</p>
        <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-bold text-link">
          Voir et télécharger
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2.5} aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}
