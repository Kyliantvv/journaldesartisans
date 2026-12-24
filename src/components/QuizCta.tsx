import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { QUIZ_PATH } from '@/lib/visibility-quiz'

/** Renvoi vers le quiz, affiché dans la rubrique Visibilité et ses articles. */
export function QuizCta({ className = '' }: { className?: string }) {
  return (
    <aside
      className={`hard-shadow flex flex-col gap-4 border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${className}`}
    >
      <div>
        <p className="font-display text-xl font-bold text-foreground">Quiz : es-tu trouvable ?</p>
        <p className="mt-1 text-muted-foreground">
          15 questions exigeantes, un score sur 100 et tes trois priorités sur Google et dans les IA.
        </p>
      </div>
      <Link
        href={QUIZ_PATH}
        className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-accent px-5 py-3 text-sm font-extrabold text-accent-foreground hover:opacity-90 sm:self-auto"
      >
        Faire le quiz
        <ArrowRight className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
      </Link>
    </aside>
  )
}
