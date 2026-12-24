import type { Metadata } from 'next'
import Link from 'next/link'
import { BadgeCheck, CalendarClock, Users } from 'lucide-react'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { shareMetadata } from '@/lib/metadata'

const TITLE = 'Qui sommes-nous ? Le Journal des Artisans, édité par Legend Web'
const DESCRIPTION =
  "Le Journal des Artisans est un média gratuit pour les artisans du bâtiment, édité par Legend Web : aides, réglementation, gestion et visibilité."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/a-propos' },
  ...shareMetadata({ path: '/a-propos', title: TITLE, description: DESCRIPTION }),
}

const PRINCIPES = [
  {
    icon: BadgeCheck,
    title: 'Des infos vérifiées',
    text: "Les chiffres, dates et montants sont vérifiés d'abord sur les sources officielles (service-public.gouv.fr, impots.gouv.fr, Urssaf, Bpifrance…), puis dans la presse et chez les organisations professionnelles. Les sources sont citées dans l'article.",
  },
  {
    icon: CalendarClock,
    title: 'Des articles datés et mis à jour',
    text: "Les aides et les règles changent souvent. Chaque article affiche sa date et on le met à jour quand la règle évolue.",
  },
  {
    icon: Users,
    title: 'Écrit pour les artisans',
    text: 'Pas de jargon : des réponses courtes, des exemples par métier et des étapes concrètes, pour les artisans seuls ou en petite équipe.',
  },
]

export default function AProposPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: 'À propos' }]} />
      <h1 className="mt-6 font-display text-3xl font-bold text-foreground sm:text-4xl">Qui sommes-nous ?</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
        Le Journal des Artisans est un média gratuit pour les artisans du bâtiment : plombiers, électriciens,
        maçons, menuisiers, peintres… On y explique les aides, les obligations, la gestion de l&apos;entreprise et
        les moyens de trouver des clients, simplement et sans jargon.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {PRINCIPES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-lg border border-border p-5">
            <Icon className="h-6 w-6 text-link" strokeWidth={2} />
            <p className="mt-3 font-bold text-foreground">{title}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 font-display text-2xl font-bold text-foreground">Qui édite le journal ?</h2>
      <p className="mt-3 leading-relaxed text-foreground/85">
        Le Journal des Artisans est édité par{' '}
        <a href="https://legendweb.fr" className="font-bold text-link hover:underline">
          Legend Web
        </a>
        , une entreprise qui aide les professionnels à être trouvés sur Google et dans les réponses des
        intelligences artificielles. Quand un article parle de visibilité en ligne, il peut citer Legend Web parmi
        d&apos;autres solutions : on le fait toujours de façon transparente.
      </p>

      <h2 className="mt-10 font-display text-2xl font-bold text-foreground">Une question, une erreur, un sujet ?</h2>
      <p className="mt-3 leading-relaxed text-foreground/85">
        Si tu repères une erreur ou si tu veux qu&apos;on traite un sujet,{' '}
        <Link href="/contact" className="font-bold text-link hover:underline">
          écris-nous
        </Link>
        . On corrige vite et on lit toutes les suggestions.
      </p>
    </main>
  )
}
