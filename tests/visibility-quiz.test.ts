import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { computeResult, isSkipped, maxPoints, QUESTIONS, type Answers } from '../src/lib/visibility-quiz.ts'

const root = new URL('../', import.meta.url)

test('le barème fait 100 points et le nombre de questions annoncé est juste', () => {
  assert.equal(QUESTIONS.reduce((sum, q) => sum + maxPoints(q), 0), 100)
  for (const file of ['src/lib/outils.ts', 'src/components/QuizCta.tsx', 'src/app/outils/es-tu-trouvable/page.tsx']) {
    assert.match(readFileSync(new URL(file, root), 'utf8'), new RegExp(`${QUESTIONS.length} questions exigeantes`), file)
  }
})

test('chaque question et chaque conseil est cohérent', () => {
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, QUESTIONS.length)
  for (const q of QUESTIONS) {
    const ids = q.options.map((o) => o.id)
    assert.equal(new Set(ids).size, ids.length, q.id)
    // Une seule réponse donne le maximum, et la dernière ne donne rien.
    assert.equal(q.options.filter((o) => o.points === maxPoints(q)).length, 1, q.id)
    assert.equal(q.options[q.options.length - 1].points, 0, q.id)
    for (const id of Object.keys(q.adviceByOption ?? {})) assert.ok(ids.includes(id), `${q.id} : ${id}`)
    for (const advice of [q.advice, ...Object.values(q.adviceByOption ?? {})]) {
      if (advice.link) assert.ok(existsSync(new URL(`content/posts/${advice.link.slug}.md`, root)), advice.link.slug)
    }
  }
})

/** Une réponse par question, choisie par `pick` parmi les réponses possibles. */
function fill(pick: (count: number, questionIndex: number) => number, fixed: Answers = {}): Answers {
  const answers: Answers = {}
  QUESTIONS.forEach((q, index) => {
    if (isSkipped(q, answers)) return
    answers[q.id] = fixed[q.id] ?? q.options[pick(q.options.length, index)].id
  })
  return answers
}

test('chaque point perdu correspond à un conseil affiché', () => {
  // Générateur fixe : le test donne toujours le même résultat.
  let seed = 42
  const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648
  for (let i = 0; i < 20000; i++) {
    const { score, advices, themes } = computeResult(fill((count) => Math.floor(random() * count)))
    assert.equal(advices.reduce((sum, a) => sum + a.gain, 0), 100 - score)
    assert.equal(themes.reduce((sum, t) => sum + t.points, 0), score)
    assert.ok(advices.every((a) => a.gain >= 2))
  }
})

test('une bonne visibilité donne toujours un bon score', () => {
  assert.equal(computeResult(fill(() => 0)).score, 100)
  // Tout est bien fait, mais ni le classement ni les IA ne suivent encore.
  const serieux = computeResult(fill(() => 0, { google: 'premiere', ia: 'une', 'ia-infos': 'erreurs' }))
  assert.ok(serieux.score >= 80, String(serieux.score))
  // Sans site, on peut encore avoir des bases solides.
  const sansSite = computeResult(fill(() => 0, { site: 'non' }))
  assert.equal(sansSite.level.label, 'Tu as des bases solides')
})

test('des réponses moyennes partout ne suffisent pas', () => {
  const { score } = computeResult(fill(() => 1))
  assert.ok(score >= 35 && score < 60, String(score))
  assert.equal(computeResult(fill((count) => count - 1)).score, 0)
})

test('sans fiche Google, la créer est la première priorité', () => {
  const { advices } = computeResult(fill(() => 1, { fiche: 'non' }))
  assert.equal(advices[0].id, 'fiche')
  assert.equal(advices[0].gain, 33)
})
