import type { Metadata } from 'next'
import Link from 'next/link'
import { ArticleTile } from '@/components/ArticleCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { getPostBySlug, type FaqItem } from '@/lib/content'
import { PROSE_CLASSES } from '@/lib/prose'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import { faqJsonLd, PUBLISHER } from '@/lib/structured-data'

type Seo = { slug: string; titre: string; description: string }

export function metadataOutil({ slug, titre, description }: Seo): Metadata {
  const url = `/outils/${slug}`
  return {
    title: { absolute: titre },
    description,
    alternates: { canonical: url },
    openGraph: { url, title: titre, description },
    twitter: { card: 'summary_large_image', title: titre, description },
  }
}

/** Gabarit d'un calculateur : réponse courte, outil, explications, questions fréquentes, sources. */
export async function OutilPage({
  seo,
  nom,
  titre,
  enBref,
  calculateur,
  faq,
  sources,
  articles,
  children,
}: {
  seo: Seo
  /** Nom court, pour le fil d'Ariane. */
  nom: string
  titre: string
  enBref: React.ReactNode
  calculateur: React.ReactNode
  faq: FaqItem[]
  sources: React.ReactNode
  /** Articles liés. Un article programmé n'apparaît qu'une fois publié. */
  articles: string[]
  children: React.ReactNode
}) {
  const lies = (await Promise.all(articles.map((slug) => getPostBySlug(slug)))).filter((p) => p !== null)
  const faqData = faqJsonLd(faq)

  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: titre,
          url: `${SITE_URL}/outils/${seo.slug}`,
          description: seo.description,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Tous',
          inLanguage: 'fr-FR',
          isAccessibleForFree: true,
          publisher: PUBLISHER,
          isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
        }}
      />
      {faqData && <JsonLd data={faqData} />}
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Breadcrumbs items={[{ name: 'Outils', href: '/outils' }, { name: nom }]} />
        <h1 className="mt-6 max-w-4xl font-display text-3xl font-bold leading-tight text-foreground sm:text-[2.6rem]">
          {titre}
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-foreground/80">{enBref}</p>
        <p className="mt-3 text-sm text-muted-foreground">
          Gratuit, sans inscription. Tes chiffres restent dans ton navigateur : ils ne nous sont pas envoyés.
        </p>
        <noscript>
          <p className="mt-6 rounded-lg bg-card p-5">
            Le calculateur a besoin de JavaScript pour fonctionner. Active-le dans ton navigateur, puis recharge la page.
          </p>
        </noscript>
        <div className="mt-8">{calculateur}</div>
      </div>

      <div className="mx-auto max-w-3xl px-4 pb-12 sm:px-6">
        <div className={PROSE_CLASSES}>
          {children}
          <h2>Questions fréquentes</h2>
          {faq.map(({ question, answer }) => (
            <div key={question}>
              <h3>{question}</h3>
              <p>{answer}</p>
            </div>
          ))}
          <hr />
          <p className="text-sm text-muted-foreground">
            Sources consultées le 24 décembre 2026 : {sources}. Ce calculateur donne un repère : pour un cas particulier,
            demande à ton comptable, à ta CMA ou à ta fédération.
          </p>
        </div>

        {lies.length > 0 && (
          <aside className="mt-12 border-t border-border pt-8">
            <h2 className="mb-4 font-display text-2xl font-bold text-foreground">Pour aller plus loin</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {lies.map((post) => (
                <ArticleTile key={post.slug} post={post} />
              ))}
            </div>
          </aside>
        )}

        <aside className="mt-12 rounded-lg bg-muted p-5 text-sm text-foreground">
          Un résultat bizarre, une règle qui a changé ?{' '}
          <Link href="/contact" className="font-bold text-link hover:underline">
            Signale-le nous
          </Link>
          , on corrige.
        </aside>
      </div>
    </main>
  )
}
