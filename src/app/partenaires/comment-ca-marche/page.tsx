import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { PartnerCta } from '@/components/PartnerCta'
import { getRealPartners } from '@/lib/partners'
import { PROSE_CLASSES } from '@/lib/prose'
import { shareMetadata } from '@/lib/metadata'

const TITLE = 'Comment fonctionnent nos partenariats'
const DESCRIPTION =
  "Qui peut devenir partenaire du Journal des Artisans, comment les contenus sponsorisés sont signalés et ce qui reste indépendant."

export function generateMetadata(): Metadata {
  const isEmpty = getRealPartners().length === 0
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: '/partenaires/comment-ca-marche' },
    ...shareMetadata({ path: '/partenaires/comment-ca-marche', title: TITLE, description: DESCRIPTION }),
    ...(isEmpty && { robots: { index: false, follow: false } }),
  }
}

export default function CommentCaMarchePage() {
  return (
    <main>
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Breadcrumbs items={[{ name: 'Partenaires', href: '/partenaires' }, { name: 'Comment ça marche' }]} />
        <h1 className="mt-6 font-display text-3xl font-bold leading-tight text-foreground sm:text-[2.6rem]">{TITLE}</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
          Le Journal des Artisans est gratuit. Pour le financer, certaines entreprises paient pour être présentées
          dans la rubrique Partenaires. Voici les règles qu&apos;on s&apos;impose, pour que tu saches toujours ce que
          tu lis.
        </p>
        <div className={PROSE_CLASSES}>
          <h2>Ce qui est sponsorisé est toujours signalé</h2>
          <p>
            Chaque fiche partenaire porte la mention <strong>« Partenaire »</strong> et chaque page de présentation
            commence par un encadré <strong>« Contenu sponsorisé »</strong> qui nomme l&apos;entreprise. C&apos;est
            une obligation légale en France (la publicité doit être reconnaissable comme telle), et c&apos;est surtout
            une question de confiance.
          </p>
          <h2>Les articles de la rédaction restent indépendants</h2>
          <p>
            Les partenaires n&apos;ont aucun droit de regard sur les <Link href="/blog">articles</Link> et les{' '}
            <Link href="/guides">guides</Link>. Un partenaire ne peut pas acheter un article, ni faire modifier ou
            retirer une information qui ne lui plaît pas. Les contenus sponsorisés restent dans leur rubrique, à part.
          </p>
          <h2>Qui peut devenir partenaire ?</h2>
          <p>Uniquement des entreprises qui rendent service aux artisans dans leur travail :</p>
          <ul>
            <li>fournisseurs de matériaux et négoces ;</li>
            <li>fabricants et distributeurs d&apos;outillage et d&apos;équipement ;</li>
            <li>assureurs (décennale, responsabilité civile, prévoyance…) ;</li>
            <li>banques et solutions de financement ;</li>
            <li>logiciels de devis, de facturation et de gestion ;</li>
            <li>services utiles au quotidien d&apos;une entreprise artisanale.</li>
          </ul>
          <p>
            On étudie chaque demande et on peut refuser une entreprise qui n&apos;a pas de lien avec le métier ou dont
            les pratiques posent question.
          </p>
          <h2>Les liens vers les partenaires</h2>
          <p>
            Les liens vers le site d&apos;un partenaire sont marqués comme sponsorisés pour les moteurs de recherche,
            comme le demande Google pour les liens payants. Ils s&apos;ouvrent dans un nouvel onglet.
          </p>
          <h2>Une erreur ou un doute ?</h2>
          <p>
            Si une présentation te semble trompeuse, <Link href="/contact">écris-nous</Link> : on vérifie et on
            corrige.
          </p>
        </div>
      </article>
      <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <PartnerCta />
      </div>
    </main>
  )
}
