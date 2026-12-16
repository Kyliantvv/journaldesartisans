import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/LegalPage'
import { CONTACT_EMAIL, LEGAL, SITE_NAME, SITE_URL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Mentions légales',
  description: `Mentions légales du ${SITE_NAME} : éditeur, directeur de la publication, hébergeur et propriété intellectuelle.`,
  alternates: { canonical: '/mentions-legales' },
}

function Field({ value }: { value: string }) {
  return value ? <>{value}</> : <em>en cours de mise à jour</em>
}

export default function MentionsLegalesPage() {
  return (
    <LegalPage title="Mentions légales" updated={LEGAL.lastUpdated}>
      <h2>Éditeur du site</h2>
      <p>
        Le site <a href={SITE_URL}>{SITE_URL.replace('https://', '')}</a> ({SITE_NAME}) est édité par{' '}
        <a href={LEGAL.publisherUrl}>{LEGAL.publisher}</a>.
      </p>
      <ul>
        <li>
          Forme juridique et capital : <Field value={[LEGAL.legalForm, LEGAL.capital].filter(Boolean).join(', ')} />
        </li>
        <li>
          SIRET : <Field value={LEGAL.siret} />
        </li>
        <li>
          Adresse : <Field value={LEGAL.address} />
        </li>
        <li>
          Contact : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </li>
      </ul>

      <h2>Directeur de la publication</h2>
      <p>
        <Field value={LEGAL.publicationDirector} />
      </p>

      <h2>Hébergeur</h2>
      <p>
        {LEGAL.host.name}, {LEGAL.host.address}. Site : <a href={LEGAL.host.url}>{LEGAL.host.url.replace('https://', '')}</a>
        .
      </p>

      <h2>Contenus et sources</h2>
      <p>
        Les articles sont rédigés par la rédaction du {`${SITE_NAME} à partir`} de sources publiques, citées et datées en
        bas de chaque article. Ils ont une valeur d&apos;information générale et ne remplacent pas le conseil
        d&apos;un professionnel (expert-comptable, avocat, chambre de métiers). Les règles et les aides évoluent :
        vérifie toujours la date de mise à jour de l&apos;article et la source officielle.
      </p>
      <p>
        Le {SITE_NAME} est édité par {LEGAL.publisher}, qui propose des services de visibilité en ligne. Quand un
        article cite {LEGAL.publisher}, c&apos;est indiqué clairement.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, la mise en page et les éléments graphiques du site sont protégés. Toute reproduction intégrale
        sans autorisation est interdite. Les courtes citations avec lien vers l&apos;article sont les bienvenues.
      </p>

      <h2>Données personnelles</h2>
      <p>
        Voir la <Link href="/confidentialite">politique de confidentialité</Link>.
      </p>
    </LegalPage>
  )
}
