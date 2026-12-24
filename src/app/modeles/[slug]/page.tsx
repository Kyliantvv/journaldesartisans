import { Fragment } from 'react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Download } from 'lucide-react'
import { ArticleCard } from '@/components/ArticleCard'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { CopyText } from '@/components/CopyText'
import { JsonLd } from '@/components/JsonLd'
import { getPostBySlug } from '@/lib/content'
import { formatDate } from '@/lib/format'
import { OPEN_GRAPH_BASE } from '@/lib/metadata'
import { getModele, MODELES, MODELES_CHECKED_AT, MODELES_PATH } from '@/lib/modeles'
import { PROSE_CLASSES } from '@/lib/prose'
import { SITE_URL } from '@/lib/site'
import { faqJsonLd, PUBLISHER } from '@/lib/structured-data'

export const dynamicParams = false

export function generateStaticParams() {
  return MODELES.map((m) => ({ slug: m.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const modele = getModele((await params).slug)
  if (!modele) return {}
  const { seoTitle: title, description } = modele
  const url = `${MODELES_PATH}/${modele.slug}`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { ...OPEN_GRAPH_BASE, type: 'website', url, title, description },
    twitter: { card: 'summary_large_image', title, description },
  }
}

/** « **gras** » dans les textes de src/lib/modeles.ts. */
function Rich({ text }: { text: string }) {
  return text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>))
}

export default async function ModelePage({ params }: { params: Promise<{ slug: string }> }) {
  const modele = getModele((await params).slug)
  if (!modele) notFound()

  const posts = (await Promise.all(modele.posts.map((s) => getPostBySlug(s)))).filter((p) => p !== null)
  const others = MODELES.filter((m) => m.slug !== modele.slug)
  const faq = faqJsonLd(modele.faq)

  return (
    <main>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: modele.title,
          description: modele.description,
          url: `${SITE_URL}${MODELES_PATH}/${modele.slug}`,
          inLanguage: 'fr-FR',
          dateModified: MODELES_CHECKED_AT,
          isAccessibleForFree: true,
          publisher: PUBLISHER,
          hasPart: modele.files.map((f) => ({
            '@type': 'DigitalDocument',
            name: f.label,
            url: `${SITE_URL}/modeles/${f.file}`,
            isAccessibleForFree: true,
          })),
        }}
      />
      {faq && <JsonLd data={faq} />}
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Breadcrumbs items={[{ name: 'Outils', href: '/outils' }, { name: 'Modèles', href: MODELES_PATH }, { name: modele.name }]} />
        <div className="mt-6 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div>
            <h1 className="font-display text-3xl font-bold leading-tight text-foreground sm:text-[2.6rem]">
              {modele.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{modele.intro}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {modele.files.map((f) => (
                <li key={f.file}>
                  <a
                    href={`/modeles/${f.file}`}
                    download
                    className="flex h-full items-center gap-4 rounded-lg bg-primary p-4 text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    <Download className="h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
                    <span>
                      <span className="block font-bold leading-snug">{f.label}</span>
                      <span className="mt-0.5 block text-sm text-slate-300">
                        {f.format} · {f.hint}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">
              Gratuit, sans inscription. Mentions vérifiées le {formatDate(MODELES_CHECKED_AT)}.
            </p>
          </div>
          <Image
            src={modele.preview.src}
            alt={modele.preview.alt}
            width={modele.preview.width}
            height={modele.preview.height}
            sizes="(min-width: 1024px) 380px, 90vw"
            priority
            className="mx-auto w-full max-w-sm rounded-lg border border-border bg-white shadow-md"
          />
        </div>

        <div className="max-w-3xl">
          <div className={PROSE_CLASSES}>
            <h2>Comment le remplir ?</h2>
            <ol>
              {modele.steps.map((s) => (
                <li key={s}>
                  <Rich text={s} />
                </li>
              ))}
            </ol>
          </div>
          {modele.copy?.map((c) => (
            <section key={c.heading} className="mt-12">
              <h2 className="font-display text-[1.6rem] font-bold text-foreground">{c.heading}</h2>
              <p className="mt-2 text-muted-foreground">{c.intro}</p>
              <CopyText text={c.text} />
            </section>
          ))}
          <div className={PROSE_CLASSES}>
            {modele.sections.map((s) => (
              <Fragment key={s.heading}>
                <h2>{s.heading}</h2>
                {s.intro && <p>{s.intro}</p>}
                <ul>
                  {s.items.map((t) => (
                    <li key={t}>
                      <Rich text={t} />
                    </li>
                  ))}
                </ul>
              </Fragment>
            ))}
            <h2>Questions fréquentes</h2>
            {modele.faq.map((f) => (
              <Fragment key={f.question}>
                <h3>{f.question}</h3>
                <p>{f.answer}</p>
              </Fragment>
            ))}
            <h2>Sources</h2>
            <ul>
              {modele.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url}>{s.label}</a>
                </li>
              ))}
            </ul>
            <p>
              Ce modèle couvre les cas courants et ne remplace pas un conseil personnalisé. En cas de doute, demande à ta
              fédération, à ta chambre de métiers ou à ton comptable. Une erreur ? <Link href="/contact">Signale-la nous</Link>.
            </p>
          </div>
        </div>

        {posts.length > 0 && (
          <aside className="mt-12 border-t border-border pt-8">
            <h2 className="mb-4 font-display text-2xl font-bold text-foreground">Pour bien comprendre</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <ArticleCard key={p.slug} post={p} />
              ))}
            </div>
          </aside>
        )}

        <aside className="mt-12 border-t border-border pt-8">
          <h2 className="mb-4 font-display text-2xl font-bold text-foreground">Les autres modèles</h2>
          <ul className="flex flex-wrap gap-3">
            {others.map((m) => (
              <li key={m.slug}>
                <Link
                  href={`${MODELES_PATH}/${m.slug}`}
                  className="block rounded-lg border border-border bg-card px-4 py-2.5 font-bold text-link shadow-sm hover:underline"
                >
                  {m.name}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </main>
  )
}
