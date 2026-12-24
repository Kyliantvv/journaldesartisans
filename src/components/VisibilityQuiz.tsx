'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check, ExternalLink, RotateCcw } from 'lucide-react'
import {
  activeQuestions,
  computeResult,
  isSkipped,
  QUESTIONS,
  type Answers,
  type QuizResult,
} from '@/lib/visibility-quiz'

/**
 * Les réponses restent dans l'onglet (sessionStorage) : le visiteur retrouve
 * son résultat en revenant d'un article, et rien n'est envoyé au serveur.
 */
const STORAGE_KEY = 'quiz-visibilite'

type QuizState = { step: number; answers: Answers }

const START: QuizState = { step: 0, answers: {} }
const listeners = new Set<() => void>()
let state: QuizState | null = null

function readStorage(): QuizState {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<QuizState> | null
    if (!saved || typeof saved.answers !== 'object' || saved.answers === null) return START
    // Ne garde que des réponses qui existent encore dans le questionnaire.
    const answers: Answers = {}
    for (const question of QUESTIONS) {
      const answer = saved.answers[question.id]
      if (question.options.some((o) => o.id === answer)) answers[question.id] = answer
    }
    const questions = activeQuestions(answers)
    const firstMissing = questions.findIndex((q) => !answers[q.id])
    const furthest = firstMissing === -1 ? questions.length : firstMissing
    const step = Number.isInteger(saved.step) ? Math.max(0, saved.step as number) : 0
    return { step: Math.min(step, furthest), answers }
  } catch {
    return START
  }
}

function getState(): QuizState {
  state ??= readStorage()
  return state
}

function setState(next: QuizState) {
  state = next
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Stockage bloqué par le navigateur : le quiz marche quand même.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function VisibilityQuiz({ publishedSlugs }: { publishedSlugs: string[] }) {
  const { step, answers } = useSyncExternalStore(subscribe, getState, () => START)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const moved = useRef(false)

  const questions = activeQuestions(answers)
  const question = questions[step]

  // Après chaque réponse, place le lecteur (écran et clavier) au début de l'étape suivante.
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    headingRef.current?.focus({ preventScroll: true })
    if (boxRef.current && (boxRef.current.getBoundingClientRect().top < 0 || !question)) {
      boxRef.current.scrollIntoView({ block: 'start' })
    }
  }, [step, question])

  function go(next: QuizState) {
    moved.current = true
    setState(next)
  }

  function answer(optionId: string) {
    const next: Answers = { ...answers, [question.id]: optionId }
    // Efface les réponses devenues sans objet (ex. plus de site, donc plus de questions sur le site).
    for (const q of QUESTIONS) if (isSkipped(q, next)) delete next[q.id]
    go({ step: step + 1, answers: next })
  }

  return (
    <div ref={boxRef} className="hard-shadow mt-8 scroll-mt-4 border border-border bg-card p-5 sm:p-8">
      {question ? (
        <>
          <div className="flex items-center justify-between gap-4 text-sm font-bold text-muted-foreground">
            <span>
              Question {step + 1} sur {questions.length}
            </span>
            {step > 0 && (
              <button
                type="button"
                onClick={() => go({ step: step - 1, answers })}
                className="-my-2 inline-flex items-center gap-1.5 py-2 text-link hover:underline"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                Précédente
              </button>
            )}
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${((step + 1) / questions.length) * 100}%` }}
            />
          </div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            id="quiz-question"
            className="mt-6 font-display text-2xl font-bold leading-snug text-foreground outline-none"
          >
            {question.title}
          </h2>
          {question.help && <p className="mt-2 leading-relaxed text-muted-foreground">{question.help}</p>}
          <div role="group" aria-labelledby="quiz-question" className="mt-6 grid gap-3">
            {question.options.map((option) => {
              const selected = answers[question.id] === option.id
              return (
                <button
                  // La clé inclut la question pour que rien ne reste « sélectionné » d'une étape à l'autre.
                  key={`${question.id}-${option.id}`}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => answer(option.id)}
                  className={`flex min-h-14 items-center justify-between gap-3 rounded-lg border-2 px-4 py-3 text-left font-semibold text-foreground transition-colors hover:border-link hover:bg-blue-50 ${
                    selected ? 'border-link bg-blue-50' : 'border-border bg-white'
                  }`}
                >
                  {option.label}
                  {selected && <Check className="h-5 w-5 shrink-0 text-link" strokeWidth={2.5} aria-hidden="true" />}
                </button>
              )
            })}
          </div>
        </>
      ) : (
        <Result
          result={computeResult(answers)}
          hasSite={answers.site !== 'non'}
          publishedSlugs={publishedSlugs}
          headingRef={headingRef}
          onBack={() => go({ step: questions.length - 1, answers })}
          onRestart={() => go(START)}
        />
      )}
    </div>
  )
}

function Result({
  result,
  hasSite,
  publishedSlugs,
  headingRef,
  onBack,
  onRestart,
}: {
  result: QuizResult
  hasSite: boolean
  publishedSlugs: string[]
  headingRef: React.RefObject<HTMLHeadingElement | null>
  onBack: () => void
  onRestart: () => void
}) {
  const { score, level, themes, strengths, advices } = result
  const priorities = advices.slice(0, 3)
  const others = advices.slice(3)

  return (
    <>
      <p className="text-sm font-bold text-muted-foreground">Ton score au quiz, d&apos;après tes réponses</p>
      <h2 ref={headingRef} tabIndex={-1} className="mt-2 font-display font-bold outline-none">
        <span className="block text-6xl" style={{ color: level.color }}>
          {score}
          <span className="text-2xl text-muted-foreground"> / 100</span>
        </span>
        <span className="mt-2 block text-2xl text-foreground">{level.label}</span>
      </h2>
      <p className="mt-2 leading-relaxed text-foreground/85">{level.text}</p>

      <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {themes.map((theme) => (
          <li key={theme.id}>
            <div className="flex justify-between gap-3 text-sm font-semibold text-foreground">
              <span>{theme.label}</span>
              <span className="shrink-0 tabular-nums">
                {theme.points} / {theme.max}
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
              <div className="h-full rounded-full bg-secondary" style={{ width: `${(theme.points / theme.max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>

      {priorities.length > 0 ? (
        <>
          <h3 className="mt-10 font-display text-2xl font-bold text-foreground">
            {priorities.length === 1 ? 'Ce qu’il te reste à faire' : 'Par quoi commencer'}
          </h3>
          <ol className="mt-4 grid gap-4">
            {priorities.map((advice, index) => (
              <li key={advice.id} className="flex gap-4 rounded-lg bg-muted p-4 sm:p-5">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground"
                >
                  {index + 1}
                </span>
                <AdviceBody advice={advice} publishedSlugs={publishedSlugs} />
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="mt-10 rounded-lg bg-muted p-5 leading-relaxed text-foreground">
          Rien à corriger d&apos;après tes réponses, bravo. Refais le quiz dans quelques mois : les avis et les photos
          vieillissent vite.
        </p>
      )}

      {others.length > 0 && (
        <details className="mt-4 rounded-lg border border-border p-4 sm:p-5">
          <summary className="cursor-pointer font-bold text-link">
            {others.length === 1 ? 'Voir 1 autre conseil' : `Voir ${others.length} autres conseils`}
          </summary>
          <ul className="mt-4 grid gap-5">
            {others.map((advice) => (
              <li key={advice.id}>
                <AdviceBody advice={advice} publishedSlugs={publishedSlugs} />
              </li>
            ))}
          </ul>
        </details>
      )}

      {strengths.length > 0 && (
        <>
          <h3 className="mt-10 font-display text-2xl font-bold text-foreground">Ce qui va déjà bien</h3>
          <ul className="mt-4 grid gap-2">
            {strengths.map((strength) => (
              <li key={strength} className="flex gap-2.5 text-foreground">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-green-700" strokeWidth={2.5} aria-hidden="true" />
                {strength}
              </li>
            ))}
          </ul>
        </>
      )}

      <LegendWebBlock hasSite={hasSite} missing={100 - score} />

      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 py-2 text-link hover:underline">
          <ArrowLeft className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          Revoir mes réponses
        </button>
        <button type="button" onClick={onRestart} className="inline-flex items-center gap-1.5 py-2 text-link hover:underline">
          <RotateCcw className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          Recommencer
        </button>
      </div>
    </>
  )
}

function AdviceBody({
  advice,
  publishedSlugs,
}: {
  advice: QuizResult['advices'][number]
  publishedSlugs: string[]
}) {
  const { title, text, link, gain } = advice
  return (
    <div className="min-w-0">
      <p className="font-bold text-foreground">
        {title}{' '}
        <span className="ml-1 inline-block whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
          {gain} points à gagner
        </span>
      </p>
      <p className="mt-1 leading-relaxed text-foreground/85">{text}</p>
      {link && publishedSlugs.includes(link.slug) && (
        <Link
          href={`/blog/${link.slug}`}
          className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-link hover:underline"
        >
          {link.label}
          <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

/** Suite commerciale, présentée comme telle. L'audit lit un site : sans site, on ne le propose pas. */
function LegendWebBlock({ hasSite, missing }: { hasSite: boolean; missing: number }) {
  return (
    <aside className="mt-10 rounded-xl bg-primary p-5 text-primary-foreground sm:p-7">
      <p className="text-sm font-bold text-accent">Proposé par Legend Web, l&apos;éditeur de ce journal</p>
      <h3 className="mt-2 font-display text-2xl font-bold">
        {missing === 0 ? 'Et maintenant, un vrai audit de ton site ?' : `Besoin d’aide pour gagner ces ${missing} points ?`}
      </h3>
      <p className="mt-2 leading-relaxed text-slate-300">
        {missing > 0 &&
          'La fiche Google, les photos et les avis, tu peux t’en occuper seul. Pour le reste, une agence peut te faire gagner du temps : c’est le métier de Legend Web, sur Google et dans les IA. '}
        {hasSite
          ? 'Ce quiz repose sur tes réponses, on n’a pas regardé ton site. L’audit gratuit de Legend Web, lui, l’analyse : tu donnes l’adresse de ton site et ton e-mail, et tu reçois le rapport par e-mail.'
          : 'Tu n’as pas encore de site, donc pas besoin d’audit : écris-leur si tu veux en parler.'}
      </p>
      <a
        href={hasSite ? 'https://legendweb.fr/audit-seo-gratuit' : 'https://legendweb.fr/contact'}
        target="_blank"
        rel="noopener"
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-extrabold text-accent-foreground hover:opacity-90"
      >
        {hasSite ? 'Demander l’audit gratuit de mon site' : 'Écrire à Legend Web'}
        <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
        <span className="sr-only">(nouvel onglet)</span>
      </a>
    </aside>
  )
}
