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
 * Legal notice data. Fields left empty are shown as « en cours de mise à jour »
 * on /mentions-legales until the publisher sends them.
 */
export const LEGAL = {
  publisher: 'Legend Web',
  publisherUrl: 'https://legendweb.fr',
  legalForm: '',
  capital: '',
  siret: '',
  address: '',
  publicationDirector: '',
  host: {
    name: 'Vercel Inc.',
    address: '440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis',
    url: 'https://vercel.com',
  },
  lastUpdated: '2026-12-16',
}
