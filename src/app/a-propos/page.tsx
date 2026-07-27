import type { Metadata } from 'next'
import { Hammer, Newspaper, Users } from 'lucide-react'

const TITLE = 'Qui sommes-nous ? Le média des artisans français'
const DESCRIPTION =
  "Le Journal des Artisans est un média indépendant dédié aux artisans français : conseils pratiques, actualités du secteur et visibilité locale."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/a-propos' },
  openGraph: { url: '/a-propos', title: TITLE, description: DESCRIPTION },
}

const VALUES = [
  {
    icon: Newspaper,
    title: 'Contenu utile',
    text: "Des articles et guides pratiques, sans jargon, écrits pour des artisans, pas pour des marketeurs.",
  },
  {
    icon: Users,
    title: 'Communauté locale',
    text: "Un annuaire pour aider les artisans à gagner en visibilité auprès de leurs clients.",
  },
  {
    icon: Hammer,
    title: 'Tous les métiers',
    text: "Menuiserie, plomberie, maçonnerie, électricité, peinture — chaque métier a sa place ici.",
  },
]

export default function AProposPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <span className="hard-shadow flex h-14 w-14 items-center justify-center rounded-full border-2 border-border bg-primary text-primary-foreground">
        <Hammer className="h-6 w-6" strokeWidth={2.5} />
      </span>
      <h1 className="mt-6 font-display text-3xl font-black uppercase text-foreground sm:text-4xl">À propos</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Le Journal des Artisans est un média dédié aux artisans français : conseils pratiques,
        actualités du secteur, aides et digitalisation. Notre mission est d&apos;aider les artisans
        à développer leur activité, y compris leur présence en ligne.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {VALUES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="hard-shadow border-2 border-border bg-card p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-border bg-accent text-accent-foreground">
              <Icon className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <p className="mt-3 font-display font-bold uppercase text-foreground">{title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
    </main>
  )
}
