'use client'

import { useRef, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Alerte, BandeauMobile, Bloc, ChampListe, ChampNombre, Choix, LigneResultat, Resultat, TexteACopier } from './Champs'
import { euros, lireNombre, nombre } from '@/lib/calculs/nombres'
import {
  calculerTva,
  getTravail,
  mentionClient,
  niveauApplicable,
  TAUX,
  TRAVAUX,
  type Lieu,
  type Niveau,
  type Zone,
} from '@/lib/calculs/tva'

const GROUPES: { niveau: Niveau; label: string }[] = [
  { niveau: 'energie', label: "Économies d'énergie" },
  { niveau: 'renovation', label: 'Rénovation et entretien' },
  { niveau: 'normal', label: 'Toujours au taux normal' },
]
const PASTILLE: Record<Niveau, string> = {
  energie: 'bg-green-100 text-green-800',
  renovation: 'bg-blue-100 text-blue-800',
  normal: 'bg-orange-100 text-orange-800',
}
const RAISON_NORMAL: Partial<Record<Lieu, string>> = {
  recent: 'Le logement a moins de 2 ans : taux normal.',
  neuf: 'Travaux qui créent du neuf : taux normal.',
  pro: 'Local professionnel : taux normal.',
}

type LigneSaisie = { id: number; travail: string; montant: string }

export function CalculateurTva() {
  const [lieu, setLieu] = useState<Lieu>('ancien')
  const [zone, setZone] = useState<Zone>('metropole')
  const [saisie, setSaisie] = useState<'ht' | 'ttc'>('ht')
  const [lignes, setLignes] = useState<LigneSaisie[]>([
    { id: 1, travail: 'isolation', montant: '5000' },
    { id: 2, travail: 'salle-de-bain', montant: '7000' },
    { id: 3, travail: 'electromenager', montant: '800' },
  ])
  const prochainId = useRef(4)

  const modifier = (id: number, changement: Partial<LigneSaisie>) =>
    setLignes((ls) => ls.map((l) => (l.id === id ? { ...l, ...changement } : l)))

  const donnees = lignes.map((l) => ({ travail: l.travail, montant: lireNombre(l.montant) ?? 0 }))
  const total = calculerTva({ lignes: donnees, lieu, zone, saisie })
  const mention = mentionClient(donnees, lieu)
  const chaudiereEtEnergie =
    lieu === 'ancien' &&
    donnees.some((l) => l.travail === 'chaudiere' && l.montant > 0) &&
    donnees.some((l) => l.montant > 0 && getTravail(l.travail).niveau === 'energie')

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <div className="min-w-0 space-y-6">
          <Bloc titre="1. Le bâtiment">
            <ChampListe label="Où se passent les travaux ?" valeur={lieu} onChange={(v) => setLieu(v as Lieu)}>
              <option value="ancien">Logement terminé depuis plus de 2 ans</option>
              <option value="recent">Logement de moins de 2 ans</option>
              <option value="neuf">Construction neuve, surélévation, agrandissement de plus de 10 %</option>
              <option value="pro">Local professionnel (bureau, commerce…)</option>
            </ChampListe>
            {lieu === 'ancien' && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                Résidence principale ou secondaire, occupée par le propriétaire ou un locataire. Si tu remets à neuf plus de la
                moitié du gros œuvre ou plus des deux tiers de chaque lot de second œuvre, choisis « construction neuve ».
              </p>
            )}
            <ChampListe label="Dans quelle région ?" valeur={zone} onChange={(v) => setZone(v as Zone)}>
              <option value="metropole">France métropolitaine</option>
              <option value="dom">Guadeloupe, Martinique, La Réunion</option>
            </ChampListe>
          </Bloc>

          <Bloc titre="2. Tes postes de travaux" aide="Une ligne par type de travaux : c'est aussi comme ça qu'il faut faire ton devis.">
            <Choix
              label="Tes montants sont"
              valeur={saisie}
              onChange={setSaisie}
              options={[
                { valeur: 'ht', label: 'Hors taxes' },
                { valeur: 'ttc', label: 'TTC' },
              ]}
            />
            <ul className="space-y-3">
              {lignes.map((ligne, index) => {
                const travail = getTravail(ligne.travail)
                const niveau = niveauApplicable(travail, lieu)
                const note = niveau === travail.niveau ? travail.note : RAISON_NORMAL[lieu]
                return (
                  <li key={ligne.id} className="rounded-lg border border-border bg-muted/60 p-3 sm:p-4">
                    <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
                      <ChampListe
                        label={`Travaux, ligne ${index + 1}`}
                        labelMasque
                        valeur={ligne.travail}
                        onChange={(v) => modifier(ligne.id, { travail: v })}
                      >
                        {GROUPES.map((groupe) => (
                          <optgroup key={groupe.niveau} label={groupe.label}>
                            {TRAVAUX.filter((t) => t.niveau === groupe.niveau).map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.label}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </ChampListe>
                      <ChampNombre
                        label={`Montant, ligne ${index + 1}`}
                        labelMasque
                        unite={saisie === 'ht' ? '€ HT' : '€ TTC'}
                        valeur={ligne.montant}
                        onChange={(v) => modifier(ligne.id, { montant: v })}
                        erreur={ligne.montant.trim() !== '' && lireNombre(ligne.montant) === null && 'Écris un nombre.'}
                      />
                    </div>
                    <div className="mt-2.5 flex items-start gap-3">
                      <span className={`shrink-0 rounded-md px-2 py-1 text-sm font-extrabold ${PASTILLE[niveau]}`}>
                        {nombre(TAUX[zone][niveau])} %
                      </span>
                      <p className="flex-1 pt-1 text-xs leading-relaxed text-muted-foreground">
                        {zone === 'dom' && niveau === travail.niveau && note ? 'Conditions identiques à la métropole.' : note}
                      </p>
                      {lignes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setLignes((ls) => ls.filter((l) => l.id !== ligne.id))}
                          aria-label={`Supprimer la ligne ${index + 1}`}
                          className="shrink-0 rounded-md p-2 text-muted-foreground hover:bg-white hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
            <button
              type="button"
              onClick={() => setLignes((ls) => [...ls, { id: prochainId.current++, travail: 'finitions', montant: '' }])}
              className="flex items-center gap-2 rounded-lg border-2 border-dashed border-slate-300 px-4 py-2.5 text-sm font-bold text-link hover:border-ring"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
              Ajouter un poste
            </button>
          </Bloc>
        </div>

        <div className="min-w-0 space-y-4 lg:sticky lg:top-4">
          <Resultat id="resultat-tva">
            <p className="text-sm font-bold uppercase tracking-wider text-slate-300">Total de ton devis</p>
            <p role="status" className="mt-2 font-display text-4xl font-bold text-accent">
              {euros(total.ttc)} <span className="text-xl">TTC</span>
            </p>
            <dl className="mt-5 divide-y divide-white/15 border-t border-white/15">
              <LigneResultat label="Total HT" valeur={euros(total.ht)} />
              {total.parTaux.map((t) => (
                <LigneResultat key={t.taux} label={`TVA ${nombre(t.taux)} % sur ${euros(t.ht)}`} valeur={euros(t.tva)} />
              ))}
              <LigneResultat fort label="TVA totale" valeur={euros(total.tva)} />
            </dl>
          </Resultat>
          {chaudiereEtEnergie && (
            <Alerte>
              <strong>Attention à la chaudière :</strong> si elle est vendue dans la même prestation que l&apos;autre équipement
              (une pompe à chaleur hybride, par exemple), tout passe à {nombre(TAUX[zone].normal)} %. Sépare bien les
              prestations.
            </Alerte>
          )}
          <Alerte>
            <strong>En franchise de TVA ?</strong> Tu ne factures aucune TVA, quel que soit le chantier. Ce calculateur
            concerne les artisans qui la facturent.
          </Alerte>
        </div>

        <BandeauMobile cible="resultat-tva" label="Total du devis" valeur={`${euros(total.ttc)} TTC`} />
      </div>
      {mention && (
        <div>
          <TexteACopier titre="La mention à faire signer au client" texte={mention} />
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Elle remplace l&apos;ancienne attestation. Pour un entretien ou une réparation de moins de 1 000 € TTC, elle
            n&apos;est pas exigée : il suffit d&apos;indiquer le nom et l&apos;adresse du client, l&apos;adresse du
            logement, la nature des travaux et que le logement a plus de 2 ans.
          </p>
        </div>
      )}
    </div>
  )
}
