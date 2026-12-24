import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calculerEcheancier, detailTva, finRetractation, premierPaiement, reglesSignature } from '../src/lib/calculs/acompte.ts'
import { dateLongue, joursFeries, lireDate, versIso } from '../src/lib/calculs/dates.ts'
import { centimes, lireNombre } from '../src/lib/calculs/nombres.ts'
import { calculerTauxHoraire, type EntreeTauxHoraire } from '../src/lib/calculs/taux-horaire.ts'
import { calculerTva, getTravail, mentionClient, niveauApplicable, TRAVAUX } from '../src/lib/calculs/tva.ts'

/** Karim, l'exemple de l'article sur le taux horaire. */
const KARIM: EntreeTauxHoraire = {
  statut: 'reel',
  semaines: 45,
  heuresParSemaine: 40,
  heuresNonFacturees: 700,
  remunerationMensuelle: 2200,
  depenses: 16_700,
  cotisations: 11_900,
  tauxCotisationsMicro: 21.5,
  marge: 10,
}
const iso = (s: string) => lireDate(s)!

test('nombres tapés à la française', () => {
  assert.equal(lireNombre('1 200,50 €'), 1200.5)
  assert.equal(lireNombre('1.200'), 1200)
  assert.equal(lireNombre('1.200,5'), 1200.5)
  assert.equal(lireNombre('12.5'), 12.5)
  assert.equal(lireNombre('1\u202f200'), 1200)
  for (const s of ['', 'abc', '-5', '1,2,3', '.']) assert.equal(lireNombre(s), null, s)
  assert.equal(centimes(1.005), 1.01)
})

test('taux horaire : mêmes chiffres que l’article (Karim)', () => {
  const r = calculerTauxHoraire(KARIM)
  assert.ok(r.ok)
  assert.equal(r.resultat.heuresTravaillees, 1800)
  assert.equal(r.resultat.heuresFacturables, 1100)
  assert.equal(r.resultat.coutAnnuel, 55_000)
  assert.equal(r.resultat.prixPlancher, 50)
  assert.equal(r.resultat.tauxConseille, 56)
  assert.equal(Math.round(r.resultat.tauxPiege), 31)
})

test('taux horaire : micro-entreprise', () => {
  const r = calculerTauxHoraire({ ...KARIM, statut: 'micro' })
  assert.ok(r.ok)
  // L'article annonce « environ 54 900 € à encaisser ».
  assert.equal(Math.round(r.resultat.coutAnnuel / 100) * 100, 54_900)
  assert.equal(Math.round(r.resultat.prixPlancher), 50)
  // La marge fait bien 10 % du prix, une fois les cotisations payées.
  const ca = r.resultat.chiffreAffaires
  assert.ok((ca - ca * 0.215 - 43_100) / ca >= 0.1)
})

test('taux horaire : saisies impossibles et arrondis', () => {
  assert.deepEqual(calculerTauxHoraire({ ...KARIM, heuresNonFacturees: 1800 }), { ok: false, erreur: 'heures' })
  assert.deepEqual(calculerTauxHoraire({ ...KARIM, marge: 100 }), { ok: false, erreur: 'marge' })
  assert.deepEqual(calculerTauxHoraire({ ...KARIM, statut: 'micro', marge: 80 }), { ok: false, erreur: 'marge' })
  const sansMarge = calculerTauxHoraire({ ...KARIM, marge: 0 })
  assert.ok(sansMarge.ok && sansMarge.resultat.tauxConseille === 50)
})

test('acompte : échéancier de l’article (12 000 €)', () => {
  const e = calculerEcheancier({ total: 12_000, acompte: 30, intermediaires: 2, solde: 10 })!
  assert.deepEqual(e.map((x) => x.montant), [3600, 3600, 3600, 1200])
})

test('acompte : la somme tombe toujours juste', () => {
  for (const total of [0.01, 99.99, 1234.56, 10_000.01])
    for (const intermediaires of [0, 1, 2, 3] as const)
      for (const acompte of [0, 15, 33.3, 40]) {
        const e = calculerEcheancier({ total, acompte, intermediaires, solde: 10 })!
        assert.equal(centimes(e.reduce((s, x) => s + x.montant, 0)), total)
      }
  assert.equal(calculerEcheancier({ total: 100, acompte: 95, intermediaires: 1, solde: 10 }), null)
  assert.equal(calculerEcheancier({ total: 100, acompte: 120, intermediaires: 0, solde: 0 }), null)
  assert.deepEqual(detailTva(3600, 10), { ht: 3272.73, tva: 327.27 })
})

test('acompte : délais légaux', () => {
  // Article : signé un lundi, pas d'acompte avant le mardi de la semaine suivante.
  assert.equal(dateLongue(premierPaiement(iso('2027-01-04'))), 'mardi 12 janvier 2027')
  assert.equal(versIso(finRetractation(iso('2027-01-04'))), '2027-01-18')
  // 14e jour un samedi → lundi ; un 1er janvier (vendredi) → lundi 4.
  assert.equal(versIso(finRetractation(iso('2027-01-09'))), '2027-01-25')
  assert.equal(versIso(finRetractation(iso('2026-12-18'))), '2027-01-04')
  assert.equal(dateLongue(iso('2027-02-01')), 'lundi 1er février 2027')
  assert.equal(dateLongue(iso('2027-01-21')), 'jeudi 21 janvier 2027')
  assert.equal(lireDate('2027-02-30'), null)
  // Pâques 2027 : 28 mars.
  const feries = joursFeries(2027)
  assert.equal(feries.size, 11)
  for (const j of ['2027-03-29', '2027-05-06', '2027-05-17']) assert.ok(feries.has(j), j)
})

test('acompte : règles selon la signature', () => {
  assert.deepEqual(reglesSignature('particulier', 'client', false), { attente7Jours: true, retractation14Jours: true })
  assert.deepEqual(reglesSignature('particulier', 'distance', false), { attente7Jours: false, retractation14Jours: true })
  const libre = { attente7Jours: false, retractation14Jours: false }
  assert.deepEqual(reglesSignature('particulier', 'locaux', false), libre)
  assert.deepEqual(reglesSignature('particulier', 'client', true), libre)
  assert.deepEqual(reglesSignature('pro', 'client', false), libre)
})

test('TVA : taux selon le bâtiment', () => {
  const niveau = (id: string, lieu: Parameters<typeof niveauApplicable>[1]) => niveauApplicable(getTravail(id), lieu)
  assert.equal(niveau('isolation', 'ancien'), 'energie')
  assert.equal(niveau('isolation', 'recent'), 'normal')
  assert.equal(niveau('solaire', 'neuf'), 'energie')
  assert.equal(niveau('solaire', 'pro'), 'normal')
  assert.equal(niveau('urgence', 'recent'), 'renovation')
  assert.equal(niveau('urgence', 'neuf'), 'normal')
  assert.equal(niveau('chaudiere', 'ancien'), 'normal')
  for (const t of TRAVAUX) assert.equal(niveauApplicable(t, 'pro'), 'normal', t.id)
  assert.equal(new Set(TRAVAUX.map((t) => t.id)).size, TRAVAUX.length)
})

test('TVA : chantier à plusieurs taux', () => {
  const lignes = [
    { travail: 'isolation', montant: 5000 },
    { travail: 'salle-de-bain', montant: 7000 },
    { travail: 'electromenager', montant: 800 },
  ]
  const r = calculerTva({ lignes, lieu: 'ancien', zone: 'metropole', saisie: 'ht' })
  assert.deepEqual(r.parTaux.map((t) => [t.taux, t.tva]), [[5.5, 275], [10, 700], [20, 160]])
  assert.equal(r.ttc, 13_935)
  // Aller-retour HT → TTC → HT.
  const retour = calculerTva({
    lignes: [
      { travail: 'isolation', montant: 5275 },
      { travail: 'salle-de-bain', montant: 7700 },
      { travail: 'electromenager', montant: 960 },
    ],
    lieu: 'ancien', zone: 'metropole', saisie: 'ttc',
  })
  assert.equal(retour.ht, 12_800)
  // Outre-mer : les deux taux réduits se rejoignent à 2,1 %.
  const dom = calculerTva({ lignes, lieu: 'ancien', zone: 'dom', saisie: 'ht' })
  assert.deepEqual(dom.parTaux.map((t) => [t.taux, t.ht]), [[2.1, 12_000], [8.5, 800]])
})

test('TVA : mention du client', () => {
  const l = (travail: string) => [{ travail, montant: 100 }]
  assert.match(mentionClient(l('isolation'), 'ancien')!, /rénovation énergétique/)
  assert.doesNotMatch(mentionClient(l('finitions'), 'ancien')!, /énergétique/)
  assert.equal(mentionClient(l('jardin'), 'ancien'), null)
  assert.equal(mentionClient(l('solaire'), 'ancien'), null)
  assert.equal(mentionClient(l('urgence'), 'recent'), null)
})
