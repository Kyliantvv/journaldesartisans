import type { Metadata } from 'next'
import Link from 'next/link'
import { CategoryNav } from '@/components/CategoryNav'

export const metadata: Metadata = {
  title: 'Page introuvable',
  robots: { index: false, follow: true },
}

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
      <p className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground">Erreur 404</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
        Cette page n&apos;existe pas (ou plus)
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
        L&apos;article a peut-être changé d&apos;adresse. Tu peux repartir de l&apos;accueil ou choisir une rubrique.
      </p>
      <CategoryNav className="mt-8 justify-center" />
      <Link
        href="/"
        className="mt-8 inline-block rounded-lg bg-primary px-5 py-3 text-sm font-extrabold text-primary-foreground hover:opacity-90"
      >
        Retour à l&apos;accueil
      </Link>
    </main>
  )
}
