import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { VisibilityQuiz } from '@/components/VisibilityQuiz'
import { getAllPosts, type FaqItem } from '@/lib/content'
import { PROSE_CLASSES } from '@/lib/prose'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import { faqJsonLd, PUBLISHER } from '@/lib/structured-data'
import { maxPoints, QUESTIONS, QUIZ_PATH, THEMES } from '@/lib/visibility-quiz'

const TITLE = 'Quiz\u00a0: es-tu trouvable sur Google et dans les IA\u00a0?'
const SEO_TITLE = 'Quiz gratuit : ton entreprise d’artisan est-elle trouvable ?'
const DESCRIPTION =
  'Fiche Google, avis, site, annuaires, ChatGPT : 15 questions exigeantes, un score sur 100 et des conseils concrets pour qu’on trouve ton entreprise.'

export const metadata: Metadata = {
  title: { absolute: SEO_TITLE },
  description: DESCRIPTION,
  alternates: { canonical: QUIZ_PATH },
  openGraph: { url: QUIZ_PATH, title: SEO_TITLE, description: DESCRIPTION },
  twitter: { card: 'summary_large_image', title: SEO_TITLE, description: DESCRIPTION },
}

const FAQ: FaqItem[] = [
  {
    question: 'Est-ce que ce quiz analyse mon site ou ma fiche Google ?',
    answer:
      'Non. Le score est calculé uniquement à partir de tes réponses. On ne visite pas ton site, on ne consulte pas ta fiche Google et on n’interroge aucune IA. Plus tes réponses sont honnêtes, plus les conseils te seront utiles.',
  },
  {
    question: 'Que deviennent mes réponses ?',
    answer:
      'Elles restent dans l’onglet de ton navigateur et disparaissent quand tu le fermes. Elles ne nous sont pas envoyées, et on ne te demande ni nom, ni e-mail, ni téléphone.',
  },
  {
    question: 'Un bon score garantit-il d’être premier sur Google ?',
    answer:
      'Non. Google classe les entreprises locales selon la pertinence, la distance et la notoriété, et tes concurrents comptent aussi. Personne ne peut garantir une première place, ni sur Google, ni dans ChatGPT.',
  },
]

export default async function EsTuTrouvablePage() {
  const posts = await getAllPosts()
  const faq = faqJsonLd(FAQ)

  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: `${TITLE} ${SITE_NAME}`,
          url: `${SITE_URL}${QUIZ_PATH}`,
          description: DESCRIPTION,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Tous',
          inLanguage: 'fr-FR',
          isAccessibleForFree: true,
          publisher: PUBLISHER,
        }}
      />
      {faq && <JsonLd data={faq} />}
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Breadcrumbs items={[{ name: 'Outils', href: '/outils' }, { name: 'Quiz : es-tu trouvable ?' }]} />
        <h1 className="mt-6 font-display text-3xl font-bold leading-tight text-foreground sm:text-[2.6rem]">{TITLE}</h1>
        <p className="mt-3 text-lg leading-relaxed text-foreground/80">
          {QUESTIONS.length} questions exigeantes sur ton entreprise, un score sur 100 et les trois choses à faire en
          premier. C&apos;est gratuit, sans e-mail à laisser.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          C&apos;est un quiz, pas un audit : le score vient seulement de tes réponses, on n&apos;analyse pas ton site. Ce journal est{' '}
          <Link href="/a-propos" className="font-semibold text-link underline underline-offset-2">
            édité par Legend Web
          </Link>
          , une entreprise dont le métier est la visibilité en ligne.
        </p>

        <VisibilityQuiz publishedSlugs={posts.map((p) => p.slug)} />
        <noscript>
          <p className="mt-4 rounded-lg bg-card p-5">
            Le quiz a besoin de JavaScript pour fonctionner. Active-le dans ton navigateur, puis recharge la page.
          </p>
        </noscript>

        <div className={PROSE_CLASSES}>
          <h2>Comment le score est-il calculé ?</h2>
          <p>
            Le quiz compte 100 points, répartis sur quatre sujets. C&apos;est un barème de la rédaction, fait pour
            t&apos;aider à choisir tes priorités : ce n&apos;est pas une note de Google.
          </p>
          <ul>
            {THEMES.map((theme) => (
              <li key={theme.id}>
                <strong>{theme.label}</strong> :{' '}
                {QUESTIONS.filter((q) => q.theme === theme.id).reduce((sum, q) => sum + maxPoints(q), 0)} points
              </li>
            ))}
          </ul>
          <p>
            La fiche Google et les avis pèsent le plus lourd, parce qu&apos;ils sont gratuits et à la portée de tous.
            Si tu n&apos;as pas de fiche ou pas de site, on saute les questions qui en dépendent et elles comptent pour
            zéro. Une réponse « je ne sais pas » vaut aussi zéro : c&apos;est un point à vérifier.
          </p>

          <p>
            Le quiz est volontairement exigeant : avoir une fiche ou un site ne suffit pas, il faut qu&apos;ils soient
            complets et à jour. Ne t&apos;inquiète donc pas d&apos;un score moyen. Chaque point perdu correspond à un
            conseil affiché dans ton résultat, avec le nombre de points à gagner.
          </p>

          <h2>Questions fréquentes</h2>
          {FAQ.map(({ question, answer }) => (
            <div key={question}>
              <h3>{question}</h3>
              <p>{answer}</p>
            </div>
          ))}
          <hr />
          <p className="text-sm text-muted-foreground">
            Sources consultées le 24 décembre 2026 :{' '}
            <a href="https://support.google.com/business/answer/7091?hl=fr">
              conseils de Google sur le classement local
            </a>
            ,{' '}
            <a href="https://support.google.com/business/answer/3474122?hl=fr">ses règles sur les avis</a>,{' '}
            <a href="https://support.google.com/webmasters/answer/9012289?hl=fr">
              aide de la Search Console sur l&apos;inspection d&apos;URL
            </a>
            , <a href="https://developers.openai.com/api/docs/bots">documentation d&apos;OpenAI sur ses robots</a>.
          </p>
        </div>
      </div>
    </main>
  )
}
