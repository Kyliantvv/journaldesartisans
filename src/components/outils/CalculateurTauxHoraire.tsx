'use client'

import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Alerte, BandeauMobile, Bloc, ChampNombre, Choix, LigneResultat, Resultat } from './Champs'
import { euros, eurosRonds, lireNombre, nombre } from '@/lib/calculs/nombres'
import { calculerTauxHoraire, MICRO, type Statut } from '@/lib/calculs/taux-horaire'

/** L'exemple de Karim, plombier seul, repris de l'article sur le taux horaire. */
const EXEMPLE = {
  semaines: '45',
  heuresParSemaine: '40',
  devis: '200',
  administratif: '180',
  trajets: '140',
  achats: '100',
  imprevus: '80',
  remuneration: '2200',
  cotisations: '11900',
  tauxCotisations: '21,5',
  vehicule: '6000',
  assurances: '3000',
  outillage: '2500',
  bureau: '3000',
  divers: '2200',
  marge: '10',
}
type Cle = keyof typeof EXEMPLE

const TEMPS: { cle: Cle; label: string }[] = [
  { cle: 'devis', label: 'Devis et visites' },
  { cle: 'administratif', label: 'Administratif et comptabilité' },
  { cle: 'trajets', label: 'Trajets' },
  { cle: 'achats', label: 'Achats, entretien du matériel' },
  { cle: 'imprevus', label: 'Reprises, formation, imprévus' },
]
const DEPENSES: { cle: Cle; label: string; aide?: string }[] = [
  { cle: 'vehicule', label: 'Véhicule', aide: 'Crédit, carburant, assurance, entretien' },
  { cle: 'assurances', label: 'Assurances', aide: 'Décennale, responsabilité civile' },
  { cle: 'outillage', label: 'Outillage' },
  { cle: 'bureau', label: 'Comptable, téléphone, logiciel' },
  { cle: 'divers', label: 'Local et divers' },
]

export function CalculateurTauxHoraire() {
  const [statut, setStatut] = useState<Statut>('reel')
  const [champs, setChamps] = useState(EXEMPLE)

  const n = (cle: Cle) => lireNombre(champs[cle]) ?? 0
  const somme = (liste: { cle: Cle }[]) => liste.reduce((total, { cle }) => total + n(cle), 0)
  const heuresNonFacturees = somme(TEMPS)
  const semaines = n('semaines')

  const calcul = calculerTauxHoraire({
    statut,
    semaines,
    heuresParSemaine: n('heuresParSemaine'),
    heuresNonFacturees,
    remunerationMensuelle: n('remuneration'),
    depenses: somme(DEPENSES),
    cotisations: n('cotisations'),
    tauxCotisationsMicro: n('tauxCotisations'),
    marge: n('marge'),
  })
  const r = calcul.ok && semaines <= 52 ? calcul.resultat : null

  const champ = (cle: Cle, label: string, unite: string, aide?: string) => (
    <ChampNombre
      key={cle}
      label={label}
      unite={unite}
      aide={aide}
      valeur={champs[cle]}
      onChange={(valeur) => setChamps((c) => ({ ...c, [cle]: valeur }))}
      erreur={
        (champs[cle].trim() !== '' && lireNombre(champs[cle]) === null && 'Écris un nombre, par exemple 1200.') ||
        (cle === 'semaines' && semaines > 52 && 'Il y a 52 semaines dans une année.')
      }
    />
  )

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
      <div className="min-w-0 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Choix
            label="Ton entreprise"
            valeur={statut}
            onChange={setStatut}
            options={[
              { valeur: 'reel', label: 'EI au réel ou société' },
              { valeur: 'micro', label: 'Micro-entreprise' },
            ]}
          />
          <button
            type="button"
            onClick={() => setChamps(EXEMPLE)}
            className="flex items-center gap-1.5 py-2 text-sm font-bold text-link hover:underline"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Remettre l&apos;exemple
          </button>
        </div>

        <Bloc
          titre="1. Tes heures"
          aide="Ce que tu travailles, moins ce qu'aucun client ne te paie directement. Tu ne sais pas ? Garde l'exemple et corrige plus tard."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {champ('semaines', 'Semaines travaillées par an', 'sem.', 'Une fois les congés retirés')}
            {champ('heuresParSemaine', 'Heures travaillées par semaine', 'h')}
          </div>
          <p className="border-t border-border pt-4 text-sm font-bold text-foreground">
            Temps non facturé, en heures par an
            <span className="block font-normal text-muted-foreground">
              Astuce : 1 heure par semaine, c&apos;est environ {nombre(semaines || 45)} heures par an.
            </span>
          </p>
          <div className="grid gap-4 sm:grid-cols-2">{TEMPS.map(({ cle, label }) => champ(cle, label, 'h / an'))}</div>
        </Bloc>

        <Bloc titre="2. Ce que ton entreprise te coûte" aide="Sans les matériaux revendus au client : ils sont chiffrés à part dans le devis.">
          <div className="grid gap-4 sm:grid-cols-2">
            {champ('remuneration', 'Ce que tu veux te verser', '€ / mois', 'Avant impôt sur le revenu')}
            {statut === 'reel'
              ? champ('cotisations', 'Cotisations sociales', '€ / an', 'Regarde ton dernier échéancier Urssaf, ou demande à ton comptable')
              : champ('tauxCotisations', 'Cotisations sociales', '% encaissé', '21,2 % + 0,3 % de formation pour un artisan')}
            {DEPENSES.map(({ cle, label, aide }) => champ(cle, label, '€ / an', aide))}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Tu récupères la TVA ? Mets tes dépenses hors taxes. Tu es en franchise de TVA ? Mets-les toutes taxes comprises.
          </p>
        </Bloc>

        <Bloc titre="3. Ta marge" aide="Elle sert à absorber un impayé, une panne ou un mois creux. Ta rémunération est déjà comptée.">
          <div className="max-w-xs">{champ('marge', 'Marge', '% du prix')}</div>
        </Bloc>
      </div>

      <div className="min-w-0 space-y-4 lg:sticky lg:top-4">
        <Resultat id="resultat-taux">
          <p className="text-sm font-bold uppercase tracking-wider text-slate-300">Ton taux horaire conseillé</p>
          {r ? (
            <>
              <p role="status" className="mt-2 font-display text-5xl font-bold text-accent">
                {eurosRonds(r.tauxConseille)} <span className="text-2xl">HT / heure</span>
              </p>
              <dl className="mt-5 divide-y divide-white/15 border-t border-white/15">
                <LigneResultat fort label="Prix plancher, sans marge" valeur={`${euros(r.prixPlancher)} / h`} />
                <LigneResultat label="Heures facturables par an" valeur={`${nombre(Math.round(r.heuresFacturables))} h`} />
                <LigneResultat label="Coût total sur l'année" valeur={eurosRonds(r.coutAnnuel)} />
                <LigneResultat label="Dont cotisations sociales" valeur={eurosRonds(r.cotisationsAnnuelles)} />
                <LigneResultat label="Main-d'œuvre à facturer sur l'année" valeur={`${eurosRonds(r.chiffreAffaires)} HT`} />
              </dl>
              {heuresNonFacturees > 0 && (
                <p className="mt-4 rounded-lg bg-white/10 p-4 text-sm leading-relaxed text-slate-100">
                  <strong className="text-white">Le piège :</strong> en divisant par toutes tes heures travaillées, tu
                  aurais trouvé {eurosRonds(r.tauxPiege)} de l&apos;heure. Tu perdrais{' '}
                  {eurosRonds(r.prixPlancher - r.tauxPiege)} à chaque heure vendue.
                </p>
              )}
            </>
          ) : (
            <p role="status" className="mt-3 text-base leading-relaxed">
              {semaines > 52
                ? 'Vérifie ton nombre de semaines : il y en a 52 dans une année.'
                : !calcul.ok && calcul.erreur === 'marge'
                  ? 'Avec une marge aussi haute, le calcul est impossible. Baisse le pourcentage.'
                  : 'Il ne reste aucune heure à facturer. Vérifie tes heures travaillées et ton temps non facturé.'}
            </p>
          )}
        </Resultat>

        {r && statut === 'micro' && r.chiffreAffaires > MICRO.plafondServices && (
          <Alerte>
            <strong>Tu dépasses le plafond de la micro-entreprise :</strong> {eurosRonds(MICRO.plafondServices)} par an pour
            des prestations. Au-delà deux années de suite, tu changes de régime. Parles-en à un comptable ou à ta CMA.
          </Alerte>
        )}
        {r && statut === 'micro' && r.chiffreAffaires > MICRO.franchiseTva && (
          <Alerte>
            <strong>Pense à la TVA :</strong> au-dessus de {eurosRonds(MICRO.franchiseTva)} de prestations par an, tu
            factures la TVA dès le 1er janvier suivant. Au-dessus de {eurosRonds(MICRO.franchiseTvaMajoree)}, c&apos;est
            tout de suite. Le taux affiché est donc hors taxes.
          </Alerte>
        )}
      </div>

      <BandeauMobile
        cible="resultat-taux"
        label="Ton taux conseillé"
        valeur={r ? `${eurosRonds(r.tauxConseille)} HT / h` : 'À vérifier'}
      />
    </div>
  )
}
