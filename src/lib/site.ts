/**
 * Single source of truth for the public origin.
 * The apex domain 308-redirects to www on Vercel, so www is the canonical host.
 */
export const SITE_URL = 'https://www.lejournaldesartisans.fr'

export const SITE_NAME = 'Journal des Artisans'

export const SITE_DESCRIPTION =
  "Le journal des artisans du bâtiment : aides, réglementation, gestion et visibilité, expliquées simplement et vérifiées sur les sources officielles."

export const CONTACT_EMAIL = 'contact@lejournaldesartisans.fr'

/**
 * Legal notice data, same as https://legendweb.fr/mentions-legales.
 * Update both sites together if the publisher's status or address changes.
 */
export const LEGAL = {
  publisher: 'Legend Web',
  publisherUrl: 'https://legendweb.fr',
  owner: 'Kylian Guillermier',
  legalForm: 'entrepreneur individuel (EI), micro-entreprise immatriculée au Registre national des entreprises (RNE)',
  siret: '108 858 622 00013',
  address: '80 avenue Charles de Gaulle, 92350 Le Plessis-Robinson, France',
  publicationDirector: 'Kylian Guillermier',
  host: {
    name: 'Vercel Inc.',
    address: '440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis',
    url: 'https://vercel.com',
  },
  lastUpdated: '2026-12-29',
}
