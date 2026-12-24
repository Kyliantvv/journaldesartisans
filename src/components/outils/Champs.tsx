'use client'

import { useId, useState } from 'react'
import { Check, Copy } from 'lucide-react'

const CADRE =
  'flex items-center rounded-lg border border-slate-300 bg-white focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/25'

/** Bloc numéroté d'un calculateur. */
export function Bloc({ titre, aide, children }: { titre: string; aide?: string; children: React.ReactNode }) {
  return (
    <fieldset className="hard-shadow min-w-0 border border-border bg-card p-5 sm:p-6">
      <legend className="float-left w-full font-display text-xl font-bold text-foreground">{titre}</legend>
      {aide && <p className="clear-both pt-1 text-sm leading-relaxed text-muted-foreground">{aide}</p>}
      <div className="clear-both space-y-4 pt-4">{children}</div>
    </fieldset>
  )
}

/** Champ nombre qui accepte la virgule et les espaces, avec le clavier chiffres sur téléphone. */
export function ChampNombre({
  label,
  valeur,
  onChange,
  unite,
  aide,
  erreur,
  labelMasque = false,
}: {
  label: string
  valeur: string
  onChange: (valeur: string) => void
  unite?: string
  aide?: string
  erreur?: string | false
  labelMasque?: boolean
}) {
  const id = useId()
  const message = erreur || aide
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelMasque ? 'sr-only' : 'mb-1.5 block text-sm font-bold text-foreground'}>
        {label}
      </label>
      <div className={`${CADRE} ${erreur ? 'border-destructive' : ''}`}>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={valeur}
          onChange={(e) => onChange(e.target.value)}
          onFocus={(e) => e.target.select()}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={message ? `${id}-aide` : undefined}
          className="w-full min-w-0 rounded-lg bg-transparent px-3 py-2.5 text-base font-semibold text-foreground outline-none"
        />
        {unite && <span className="shrink-0 pr-3 text-sm text-muted-foreground">{unite}</span>}
      </div>
      {message && (
        <p id={`${id}-aide`} className={`mt-1 text-xs leading-relaxed ${erreur ? 'font-semibold text-destructive' : 'text-muted-foreground'}`}>
          {message}
        </p>
      )}
    </div>
  )
}

export function ChampListe({
  label,
  valeur,
  onChange,
  children,
  labelMasque = false,
}: {
  label: string
  valeur: string
  onChange: (valeur: string) => void
  children: React.ReactNode
  labelMasque?: boolean
}) {
  const id = useId()
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelMasque ? 'sr-only' : 'mb-1.5 block text-sm font-bold text-foreground'}>
        {label}
      </label>
      <div className={CADRE}>
        <select
          id={id}
          value={valeur}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 rounded-lg bg-transparent px-3 py-2.5 text-base font-semibold text-foreground outline-none"
        >
          {children}
        </select>
      </div>
    </div>
  )
}

/** Choix unique présenté en boutons (de vrais boutons radio, utilisables au clavier). */
export function Choix<T extends string>({
  label,
  valeur,
  onChange,
  options,
}: {
  label: string
  valeur: T
  onChange: (valeur: T) => void
  options: { valeur: T; label: string }[]
}) {
  const nom = useId()
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-sm font-bold text-foreground">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.valeur}
            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-foreground transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name={nom}
              value={option.valeur}
              checked={valeur === option.valeur}
              onChange={() => onChange(option.valeur)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Encadré du résultat. */
export function Resultat({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <section
      id={id}
      aria-label="Ton résultat"
      className="scroll-mt-4 rounded-xl bg-primary p-6 text-white shadow-lg"
    >
      {children}
    </section>
  )
}

export function LigneResultat({ label, valeur, fort = false }: { label: string; valeur: string; fort?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 py-2 ${fort ? 'text-base font-bold' : 'text-sm'}`}>
      <dt className={fort ? 'text-white' : 'text-slate-300'}>{label}</dt>
      <dd className="shrink-0 font-bold tabular-nums text-white">{valeur}</dd>
    </div>
  )
}

/** Sur téléphone, le résultat est sous le formulaire : ce bandeau le garde sous les yeux. */
export function BandeauMobile({ cible, label, valeur }: { cible: string; label: string; valeur: string }) {
  return (
    <a
      href={`#${cible}`}
      className="sticky bottom-3 z-10 flex items-center justify-between gap-3 rounded-xl border border-white/20 bg-primary px-4 py-3 text-white shadow-xl lg:hidden"
    >
      <span className="text-sm text-slate-300">{label}</span>
      <span className="text-right text-lg font-extrabold text-accent">{valeur}</span>
    </a>
  )
}

export function Alerte({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-amber-50 p-4 text-sm leading-relaxed text-foreground ring-1 ring-amber-200">{children}</div>
  )
}

/** Texte prêt à coller dans un devis. */
export function TexteACopier({ titre, texte }: { titre: string; texte: string }) {
  const [etat, setEtat] = useState<'pret' | 'copie' | 'echec'>('pret')

  async function copier() {
    try {
      await navigator.clipboard.writeText(texte)
      setEtat('copie')
    } catch {
      setEtat('echec')
    }
    setTimeout(() => setEtat('pret'), 2500)
  }

  return (
    <div className="hard-shadow border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold text-foreground">{titre}</h2>
        <button
          type="button"
          onClick={copier}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white hover:opacity-90"
        >
          {etat === 'copie' ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          <span aria-live="polite">
            {etat === 'copie' ? 'Copié' : etat === 'echec' ? 'Sélectionne le texte' : 'Copier'}
          </span>
        </button>
      </div>
      <p className="mt-3 whitespace-pre-line rounded-lg bg-muted p-4 text-[15px] leading-relaxed text-foreground">{texte}</p>
    </div>
  )
}
