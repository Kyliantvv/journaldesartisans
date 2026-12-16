import Link from 'next/link'
import { Mail } from 'lucide-react'
import { CONTACT_EMAIL } from '@/lib/site'

const SUBJECT = encodeURIComponent('Devenir partenaire du Journal des Artisans')

/** Contact block for businesses that want to appear in the Partenaires section. No prices on purpose. */
export function PartnerCta() {
  return (
    <section className="rounded-2xl bg-primary px-6 py-8 text-primary-foreground sm:px-10">
      <h2 className="font-display text-2xl font-bold">Ton entreprise travaille pour les artisans ?</h2>
      <p className="mt-3 max-w-2xl leading-relaxed text-slate-300">
        Fournisseur, assureur, banque, éditeur de logiciel, fabricant d&apos;outillage… Présente ton offre aux artisans
        qui lisent le Journal. On étudie chaque demande et on n&apos;accepte que des entreprises vraiment utiles au
        métier.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <a
          href={`mailto:${CONTACT_EMAIL}?subject=${SUBJECT}`}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-extrabold text-accent-foreground hover:opacity-90"
        >
          <Mail className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          Devenir partenaire
        </a>
        <Link href="/partenaires/comment-ca-marche" className="text-sm font-bold text-white underline-offset-2 hover:underline">
          Comment fonctionnent nos partenariats
        </Link>
      </div>
    </section>
  )
}
