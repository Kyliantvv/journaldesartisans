'use client'

import { useId, useState } from 'react'
import { Alerte, BandeauMobile, Bloc, ChampListe, ChampNombre, Choix, LigneResultat, Resultat, TexteACopier } from './Champs'
import {
  calculerEcheancier,
  detailTva,
  finRetractation,
  premierPaiement,
  reglesSignature,
  type LieuSignature,
  type TypeClient,
} from '@/lib/calculs/acompte'
import { dateLongue, lireDate } from '@/lib/calculs/dates'
import { euros, lireNombre, nombre } from '@/lib/calculs/nombres'

export function CalculateurAcompte() {
  const [total, setTotal] = useState('12000')
  const [acompte, setAcompte] = useState('30')
  const [intermediaires, setIntermediaires] = useState<'0' | '1' | '2' | '3'>('2')
  const [solde, setSolde] = useState('10')
  const [tva, setTva] = useState('10')
  const [client, setClient] = useState<TypeClient>('particulier')
  const [lieu, setLieu] = useState<LieuSignature>('client')
  const [urgence, setUrgence] = useState<'non' | 'oui'>('non')
  const [date, setDate] = useState('')
  const idDate = useId()

  const montant = lireNombre(total) ?? 0
  const pourcentage = lireNombre(acompte) ?? 0
  const etapes =
    montant > 0
      ? calculerEcheancier({
          total: montant,
          acompte: pourcentage,
          intermediaires: Number(intermediaires) as 0 | 1 | 2 | 3,
          solde: lireNombre(solde) ?? 0,
        })
      : null
  const montantAcompte = etapes && pourcentage > 0 ? etapes[0].montant : 0
  const taux = Number(tva)
  const facture = detailTva(montantAcompte, taux)

  const estUrgence = client === 'particulier' && lieu === 'client' && urgence === 'oui'
  const regles = reglesSignature(client, lieu, estUrgence)
  const signature = lireDate(date)
  const encaissement = !regles.attente7Jours
    ? 'dès la signature'
    : signature
      ? `à partir du ${dateLongue(premierPaiement(signature))}`
      : '7 jours après la signature'

  const phrase = etapes
    ? [
        montantAcompte > 0
          ? `Acompte de ${nombre(pourcentage)} % du montant TTC, soit ${euros(montantAcompte)}, à verser à la commande.` +
            (regles.attente7Jours ? ' Devis signé au domicile du client : aucun paiement avant la fin du délai légal de 7 jours.' : '')
          : 'Aucun acompte à la commande.',
        ...etapes
          .slice(montantAcompte > 0 ? 1 : 0)
          .map((e) => `${e.libelle} : ${euros(e.montant)} TTC (${nombre(e.pourcentage)} %).`),
      ].join('\n')
    : null

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <div className="min-w-0 space-y-6">
          <Bloc titre="1. Ton devis">
            <div className="grid gap-4 sm:grid-cols-2">
              <ChampNombre
                label="Total du devis"
                unite="€ TTC"
                valeur={total}
                onChange={setTotal}
                erreur={montant <= 0 && 'Écris le total du devis.'}
              />
              <ChampListe label="TVA du devis" valeur={tva} onChange={setTva}>
                <option value="0">Pas de TVA (franchise)</option>
                <option value="5.5">5,5 %</option>
                <option value="10">10 %</option>
                <option value="20">20 %</option>
              </ChampListe>
            </div>
          </Bloc>

          <Bloc titre="2. Les paiements">
            <div>
              <ChampNombre
                label="Acompte à la commande"
                unite="% du total"
                valeur={acompte}
                onChange={setAcompte}
                erreur={pourcentage > 100 && "L'acompte ne peut pas dépasser 100 %."}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                {['20', '30', '40'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setAcompte(v)}
                    aria-pressed={acompte === v}
                    className="rounded-md bg-muted px-3 py-1.5 text-sm font-bold text-foreground hover:bg-slate-200 aria-pressed:bg-primary aria-pressed:text-white"
                  >
                    {v} %
                  </button>
                ))}
              </div>
            </div>
            <Choix
              label="Paiements en cours de chantier"
              valeur={intermediaires}
              onChange={setIntermediaires}
              options={[
                { valeur: '0', label: 'Aucun' },
                { valeur: '1', label: '1' },
                { valeur: '2', label: '2' },
                { valeur: '3', label: '3' },
              ]}
            />
            {intermediaires !== '0' && (
              <ChampNombre
                label="Solde à la réception"
                unite="% du total"
                valeur={solde}
                onChange={setSolde}
                erreur={montant > 0 && !etapes && pourcentage <= 100 && 'Acompte et solde font déjà 100 % : baisse l’un des deux.'}
              />
            )}
          </Bloc>

          <Bloc titre="3. La signature" aide="C'est elle qui décide quand tu as le droit d'encaisser.">
            <Choix
              label="Ton client"
              valeur={client}
              onChange={setClient}
              options={[
                { valeur: 'particulier', label: 'Un particulier' },
                { valeur: 'pro', label: 'Un professionnel' },
              ]}
            />
            {client === 'particulier' && (
              <>
                <Choix
                  label="Où le devis est-il signé ?"
                  valeur={lieu}
                  onChange={setLieu}
                  options={[
                    { valeur: 'client', label: 'Chez le client' },
                    { valeur: 'locaux', label: 'Dans tes locaux' },
                    { valeur: 'distance', label: 'À distance (mail, téléphone)' },
                  ]}
                />
                {lieu === 'client' && (
                  <Choix
                    label="Est-ce une réparation urgente demandée par le client ?"
                    valeur={urgence}
                    onChange={setUrgence}
                    options={[
                      { valeur: 'non', label: 'Non' },
                      { valeur: 'oui', label: 'Oui (fuite, porte bloquée…)' },
                    ]}
                  />
                )}
                {regles.retractation14Jours && (
                  <div>
                    <label htmlFor={idDate} className="mb-1.5 block text-sm font-bold text-foreground">
                      Date de signature
                    </label>
                    <input
                      id={idDate}
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base font-semibold text-foreground outline-none focus:border-ring focus:ring-2 focus:ring-ring/25"
                    />
                  </div>
                )}
              </>
            )}
          </Bloc>
        </div>

        <div className="min-w-0 space-y-4 lg:sticky lg:top-4">
          <Resultat id="resultat-acompte">
            <p className="text-sm font-bold uppercase tracking-wider text-slate-300">Ton acompte</p>
            {etapes ? (
              <>
                <p role="status" className="mt-2 font-display text-4xl font-bold text-accent">
                  {euros(montantAcompte)} <span className="text-xl">TTC</span>
                </p>
                {montantAcompte > 0 && (
                  <p className="mt-3 text-base leading-relaxed">
                    À encaisser <strong>{encaissement}</strong>
                    {regles.attente7Jours ? ', pas avant.' : '.'}
                  </p>
                )}
                <dl className="mt-5 divide-y divide-white/15 border-t border-white/15">
                  {etapes.map((etape) => (
                    <LigneResultat
                      key={etape.libelle}
                      label={`${etape.libelle} (${nombre(etape.pourcentage)} %)`}
                      valeur={euros(etape.montant)}
                    />
                  ))}
                  <LigneResultat fort label="Total TTC" valeur={euros(montant)} />
                </dl>
                {montantAcompte > 0 && (
                  <p className="mt-4 rounded-lg bg-white/10 p-4 text-sm leading-relaxed text-slate-100">
                    <strong className="text-white">Sur ta facture d&apos;acompte :</strong>{' '}
                    {taux === 0
                      ? `${euros(montantAcompte)}, sans TVA, avec ta mention de franchise.`
                      : `${euros(facture.ht)} HT + ${euros(facture.tva)} de TVA.`}
                  </p>
                )}
              </>
            ) : (
              <p role="status" className="mt-3 text-base leading-relaxed">
                Vérifie le total et les pourcentages pour voir ton échéancier.
              </p>
            )}
          </Resultat>

          {regles.attente7Jours && (
            <Alerte>
              <strong>Aucun paiement pendant 7 jours,</strong> même un chèque que tu promets de ne pas encaisser, et même si
              c&apos;est le client qui t&apos;a fait venir. Tu risques jusqu&apos;à 2 ans de prison et 150 000 € d&apos;amende.
            </Alerte>
          )}
          {estUrgence && (
            <Alerte>
              <strong>Urgence :</strong> tu peux te faire payer tout de suite, mais seulement pour ce qui est nécessaire à la
              réparation. Le reste demande un devis normal, avec les 7 jours d&apos;attente.
            </Alerte>
          )}
          {regles.retractation14Jours && (
            <Alerte>
              <strong>Le client peut changer d&apos;avis pendant 14 jours</strong>
              {signature ? `, jusqu'au ${dateLongue(finRetractation(signature))} inclus` : ' après la signature'}. Remets-lui le
              formulaire de rétractation. Si tu fournis du matériel, ce délai peut courir à partir de la livraison.
            </Alerte>
          )}
          {client === 'particulier' && lieu === 'distance' && (
            <Alerte>
              Tu es passé chez lui et il accepte ensuite par mail ? Dans le doute, attends aussi 7 jours avant
              d&apos;encaisser.
            </Alerte>
          )}
          {client === 'pro' && (
            <Alerte>
              Entre professionnels, l&apos;acompte est libre. Exception possible : un client de 5 salariés au plus, qui signe hors
              de tes locaux pour des travaux sans lien avec son activité principale. Applique alors les règles du
              particulier.
            </Alerte>
          )}
          {client === 'particulier' && pourcentage > 40 && pourcentage <= 100 && (
            <Alerte>
              <strong>C&apos;est élevé.</strong> La loi ne fixe pas de maximum, mais l&apos;usage est de 20 à 30 %.
              {pourcentage === 100
                ? ' Exiger la totalité avant les travaux peut être jugé abusif.'
                : ' Explique au client à quoi sert cette somme.'}
            </Alerte>
          )}
        </div>

        <BandeauMobile cible="resultat-acompte" label="Ton acompte" valeur={etapes ? `${euros(montantAcompte)} TTC` : 'À vérifier'} />
      </div>
      {phrase && <TexteACopier titre="Le texte à mettre sur ton devis" texte={phrase} />}
    </div>
  )
}
