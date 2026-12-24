import type { Metadata } from 'next'
import { Mail } from 'lucide-react'
import { CONTACT_EMAIL } from '@/lib/site'
import { shareMetadata } from '@/lib/metadata'

const TITLE = 'Contact'
const DESCRIPTION =
  "Une question, une erreur ou une idée de sujet ? Écris à la rédaction du Journal des Artisans."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/contact' },
  ...shareMetadata({ path: '/contact', title: `${TITLE} | Journal des Artisans`, description: DESCRIPTION }),
}

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">Contact</h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
        Une question, une erreur repérée, un sujet que tu aimerais voir traité ? Écris-nous, on répond à tout le monde.
      </p>
      <a
        href={`mailto:${CONTACT_EMAIL}`}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:opacity-90"
      >
        <Mail className="h-4 w-4" strokeWidth={2.5} />
        {CONTACT_EMAIL}
      </a>
    </main>
  )
}
