import type { Metadata } from 'next'
import { Mail } from 'lucide-react'
import { CONTACT_EMAIL } from '@/lib/site'

const TITLE = 'Contact'
const DESCRIPTION =
  "Une question, une suggestion d'article ou une demande d'inscription à l'annuaire ? Contactez la rédaction du Journal des Artisans."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/contact' },
  openGraph: { url: '/contact', title: `${TITLE} | Journal des Artisans`, description: DESCRIPTION },
}

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <span className="hard-shadow flex h-14 w-14 items-center justify-center rounded-full border-2 border-border bg-primary text-primary-foreground">
        <Mail className="h-6 w-6" strokeWidth={2.5} />
      </span>
      <h1 className="mt-6 font-display text-3xl font-black uppercase text-foreground sm:text-4xl">Contact</h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
        Une question, une suggestion d&apos;article, envie de figurer dans l&apos;annuaire ? Écrivez-nous.
      </p>
      <a
        href={`mailto:${CONTACT_EMAIL}`}
        className="hard-shadow hard-press mt-6 inline-flex items-center gap-2 border-2 border-border bg-accent px-5 py-3 text-sm font-bold uppercase text-accent-foreground"
      >
        <Mail className="h-4 w-4" strokeWidth={2.5} />
        {CONTACT_EMAIL}
      </a>
    </main>
  )
}
