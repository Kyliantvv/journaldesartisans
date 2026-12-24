'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

/** Texte prêt à copier dans un e-mail ou un SMS. */
export function CopyText({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle')

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState('done')
    } catch {
      setState('error')
    }
    setTimeout(() => setState('idle'), 3000)
  }

  return (
    <div className="mt-4 overflow-hidden rounded-lg border border-border bg-card">
      <p className="whitespace-pre-wrap p-5 text-[15px] leading-relaxed text-foreground">{text}</p>
      <div className="flex items-center gap-3 border-t border-border bg-muted px-5 py-3">
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {state === 'done' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          Copier le texte
        </button>
        <span role="status" className="text-sm text-muted-foreground">
          {state === 'done' && 'Copié'}
          {state === 'error' && 'Copie impossible : sélectionne le texte à la main.'}
        </span>
      </div>
    </div>
  )
}
