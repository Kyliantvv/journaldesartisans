import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/LegalPage'
import { CONTACT_EMAIL, LEGAL, SITE_NAME } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Politique de confidentialité',
  description: `Quelles données le ${SITE_NAME} collecte, pourquoi, combien de temps, et comment exercer tes droits.`,
  alternates: { canonical: '/confidentialite' },
}

export default function ConfidentialitePage() {
  return (
    <LegalPage title="Politique de confidentialité" updated={LEGAL.lastUpdated}>
      <p>
        <strong>En bref :</strong> le {SITE_NAME} ne dépose pas de cookie publicitaire, n&apos;a pas de compte
        utilisateur et ne vend aucune donnée. On mesure seulement l&apos;audience de façon anonyme.
      </p>

      <h2>Responsable du traitement</h2>
      <p>
        {LEGAL.publisher}, éditeur du site (coordonnées dans les{' '}
        <Link href="/mentions-legales">mentions légales</Link>). Contact : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>Mesure d&apos;audience</h2>
      <p>
        Le site utilise Vercel Web Analytics et Vercel Speed Insights pour compter les visites et mesurer la
        vitesse des pages. D&apos;après la{' '}
        <a href="https://vercel.com/docs/analytics/privacy-policy">documentation de Vercel</a>, ces outils
        n&apos;utilisent pas de cookie tiers : chaque visite est rattachée à une empreinte technique calculée à
        partir de la requête, effacée au bout de 24 heures, et seules des statistiques agrégées sont conservées
        (page vue, site d&apos;origine, pays, type d&apos;appareil et de navigateur).
      </p>

      <h2>Quand tu nous écris</h2>
      <p>
        Si tu nous envoies un e-mail, on utilise ton adresse et ton message uniquement pour te répondre. On les
        garde le temps de l&apos;échange, puis au maximum 3 ans, sauf si tu demandes leur suppression avant.
      </p>

      <h2>Hébergement</h2>
      <p>
        Le site est hébergé par {LEGAL.host.name} ({LEGAL.host.address}). Comme tout hébergeur, il traite
        techniquement les adresses IP pour afficher les pages et protéger le site.
      </p>

      <h2>Tes droits</h2>
      <p>
        Tu peux demander l&apos;accès, la correction ou la suppression des données qui te concernent, ou
        t&apos;opposer à leur utilisation, en écrivant à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        Si la réponse ne te convient pas, tu peux saisir la <a href="https://www.cnil.fr/fr/plaintes">CNIL</a>.
      </p>
    </LegalPage>
  )
}
