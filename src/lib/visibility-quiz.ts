/**
 * Mini-test « Es-tu trouvable ? » : questions, barème et conseils.
 * Le score vient uniquement des réponses de l'artisan, rien n'est analysé.
 * Les points maximum de toutes les questions font 100.
 */

export const QUIZ_PATH = '/outils/es-tu-trouvable'

export type ThemeId = 'fiche' | 'site' | 'ailleurs' | 'resultats'

export const THEMES: { id: ThemeId; label: string }[] = [
  { id: 'fiche', label: 'Fiche Google et avis' },
  { id: 'site', label: 'Site internet' },
  { id: 'ailleurs', label: 'Présence ailleurs sur le web' },
  { id: 'resultats', label: 'Résultats dans Google et les IA' },
]

export type QuizOption = { id: string; label: string; points: number }

export type Advice = {
  title: string
  text: string
  /** Article du journal qui détaille la marche à suivre. */
  link?: { slug: string; label: string }
}

export type QuizQuestion = {
  id: string
  theme: ThemeId
  title: string
  help?: string
  options: QuizOption[]
  /** Question sautée (0 point) si une réponse précédente la rend sans objet. */
  skipIf?: { question: string; option: string }
  /** Ce qui s'affiche dans les points forts quand la réponse vaut le maximum. */
  strength: string
  /** Conseil par défaut, remplacé au besoin selon la réponse donnée. */
  advice: Advice
  adviceByOption?: Record<string, Advice>
}

const FICHE_LINK = { slug: 'fiche-google-artisan-pas-a-pas', label: 'Créer et remplir sa fiche Google, pas à pas' }
const AVIS_LINK = { slug: 'repondre-avis-google-artisan', label: 'Comment répondre aux avis Google' }
const IA_LINK = { slug: 'etre-cite-par-chatgpt-artisan', label: 'Être recommandé par ChatGPT et les autres IA' }
const SITE_LINK = { slug: 'site-internet-artisan-utile', label: 'Ce que doit contenir un site d’artisan' }

export const QUESTIONS: QuizQuestion[] = [
  {
    id: 'fiche',
    theme: 'fiche',
    title: 'As-tu une fiche d’établissement Google ?',
    help: 'C’est l’encadré avec tes horaires, ton téléphone et tes avis, qui apparaît aussi sur Google Maps.',
    options: [
      { id: 'complete', label: 'Oui, complète et à jour', points: 15 },
      { id: 'partielle', label: 'Oui, mais incomplète ou pas à jour', points: 7 },
      { id: 'non', label: 'Non, ou je ne sais pas', points: 0 },
    ],
    strength: 'Ta fiche Google est complète et à jour.',
    advice: {
      title: 'Complète ta fiche Google',
      text: 'Vérifie ton métier principal, tes communes d’intervention, tes horaires, ton téléphone et la liste de tes services. Google explique qu’une fiche complète et détaillée l’aide à la faire correspondre aux bonnes recherches.',
      link: FICHE_LINK,
    },
    adviceByOption: {
      non: {
        title: 'Crée ta fiche Google, c’est la priorité',
        text: 'Elle est gratuite, et c’est elle qui peut te faire apparaître sur Google Maps. Cherche d’abord le nom de ton entreprise : une fiche existe peut-être déjà, il suffit alors de la revendiquer. Les photos et les avis viendront juste après.',
        link: FICHE_LINK,
      },
    },
  },
  {
    id: 'photos',
    theme: 'fiche',
    title: 'As-tu ajouté des photos de chantier sur ta fiche ces 3 derniers mois ?',
    skipIf: { question: 'fiche', option: 'non' },
    options: [
      { id: 'oui', label: 'Oui', points: 6 },
      { id: 'anciennes', label: 'J’ai des photos, mais plus anciennes', points: 3 },
      { id: 'non', label: 'Non, aucune photo de mes chantiers', points: 0 },
    ],
    strength: 'Tu montres tes chantiers récents sur ta fiche.',
    advice: {
      title: 'Ajoute des photos à chaque fin de chantier',
      text: 'Deux ou trois photos suffisent, avec un avant/après quand c’est possible. Le client voit que tu travailles et ce que tu sais faire. Demande toujours son accord au propriétaire avant de publier.',
      link: FICHE_LINK,
    },
  },
  {
    id: 'avis',
    theme: 'fiche',
    title: 'Combien d’avis Google as-tu reçus ces 6 derniers mois ?',
    skipIf: { question: 'fiche', option: 'non' },
    options: [
      { id: 'cinq', label: '5 ou plus', points: 12 },
      { id: 'quelques', label: 'Entre 1 et 4', points: 6 },
      { id: 'zero', label: 'Aucun, ou je ne sais pas', points: 0 },
    ],
    strength: 'Tu reçois des avis régulièrement.',
    advice: {
      title: 'Demande un avis à la fin de chaque chantier',
      text: 'Envoie le lien direct de ta fiche par SMS le jour où tu termines, quand le client est content. Propose-le à tous tes clients, sans rien offrir en échange et sans dicter le texte. Google tient compte du nombre d’avis dans son classement local.',
      link: AVIS_LINK,
    },
  },
  {
    id: 'reponses',
    theme: 'fiche',
    title: 'Réponds-tu aux avis que tu reçois ?',
    skipIf: { question: 'fiche', option: 'non' },
    options: [
      { id: 'tous', label: 'Oui, à tous ou presque', points: 5 },
      { id: 'parfois', label: 'De temps en temps', points: 2 },
      { id: 'non', label: 'Non, ou je n’ai pas encore d’avis', points: 0 },
    ],
    strength: 'Tu réponds à tes avis.',
    advice: {
      title: 'Réponds à tous tes avis, même les bons',
      text: 'Deux phrases suffisent : un merci et un mot sur le chantier. Pour un avis négatif, reste calme et propose une solution. Les futurs clients lisent surtout ta façon de répondre.',
      link: AVIS_LINK,
    },
  },
  {
    id: 'site',
    theme: 'site',
    title: 'As-tu un site internet pour ton entreprise ?',
    help: 'Une page Facebook ou Instagram ne compte pas comme un site.',
    options: [
      { id: 'jour', label: 'Oui, et il est à jour', points: 12 },
      { id: 'ancien', label: 'Oui, mais il est ancien ou pas à jour', points: 6 },
      { id: 'non', label: 'Non', points: 0 },
    ],
    strength: 'Tu as un site à jour.',
    advice: {
      title: 'Remets ton site à jour',
      text: 'Commence par ce qui fait perdre des clients : téléphone, communes, services que tu ne fais plus. Ajoute ensuite quelques chantiers récents avec photos.',
      link: SITE_LINK,
    },
    adviceByOption: {
      non: {
        title: 'Prévois un site simple, sans te précipiter',
        text: 'Un site n’est pas obligatoire, et ta fiche Google passe avant. Mais c’est la seule source d’information que tu contrôles entièrement. Quelques pages claires suffisent : tes services, tes communes, tes chantiers, ton contact. Garde bien le nom de domaine à ton nom.',
        link: SITE_LINK,
      },
    },
  },
  {
    id: 'contenu',
    theme: 'site',
    title: 'Ton site dit-il clairement ton métier, tes communes et montre-t-il tes chantiers ?',
    skipIf: { question: 'site', option: 'non' },
    options: [
      { id: 'tout', label: 'Oui, les trois', points: 9 },
      { id: 'partie', label: 'Seulement une partie', points: 4 },
      { id: 'non', label: 'Non, ou je ne sais pas', points: 0 },
    ],
    strength: 'Ton site dit clairement ce que tu fais et où.',
    advice: {
      title: 'Précise tes services et tes communes sur ton site',
      text: 'Fais une page par grand type de travaux, avec les communes où tu te déplaces vraiment et des photos de tes chantiers. Évite les pages vides copiées pour chaque ville : elles n’aident ni les clients, ni Google.',
      link: SITE_LINK,
    },
  },
  {
    id: 'indexe',
    theme: 'site',
    title: 'Quand tu tapes « site:tonsite.fr » dans Google, tes pages apparaissent-elles ?',
    help: 'Remplace tonsite.fr par ton adresse, sans espace après les deux-points. Tu peux faire l’essai maintenant.',
    skipIf: { question: 'site', option: 'non' },
    options: [
      { id: 'oui', label: 'Oui, je vois mes pages', points: 7 },
      { id: 'non', label: 'Non, rien ne sort', points: 0 },
      { id: 'inconnu', label: 'Je n’ai pas vérifié', points: 0 },
    ],
    strength: 'Google connaît bien ton site.',
    advice: {
      title: 'Vérifie que Google connaît ton site',
      text: 'Tape « site: » suivi de l’adresse de ton site dans Google. Si tes pages sortent, c’est bon signe. Pour une réponse sûre, utilise la Search Console, l’outil gratuit de Google.',
    },
    adviceByOption: {
      non: {
        title: 'Cherche pourquoi Google n’affiche pas ton site',
        text: 'Un site très récent peut simplement ne pas encore être passé en revue. Sinon, il est peut-être bloqué par un réglage. L’outil d’inspection de la Search Console, gratuit, t’indique la raison. Demande aussi à la personne qui gère ton site.',
      },
    },
  },
  {
    id: 'coherence',
    theme: 'ailleurs',
    title: 'Ton nom, ton téléphone et ton métier sont-ils les mêmes partout en ligne ?',
    help: 'Fiche Google, site, Facebook, annuaires…',
    options: [
      { id: 'oui', label: 'Oui, j’ai vérifié', points: 10 },
      { id: 'presque', label: 'À peu près, il reste d’anciennes infos', points: 5 },
      { id: 'inconnu', label: 'Non, ou je ne sais pas', points: 0 },
    ],
    strength: 'Tes informations sont les mêmes partout.',
    advice: {
      title: 'Mets les mêmes informations partout',
      text: 'Cherche le nom de ton entreprise, puis ton numéro de téléphone, dans Google. Note chaque page où une information est fausse ou ancienne, et corrige-les une par une. Des informations contradictoires font hésiter les clients, et peuvent tromper les IA.',
      link: IA_LINK,
    },
  },
  {
    id: 'annuaires',
    theme: 'ailleurs',
    title: 'D’autres sites sérieux parlent-ils de ton entreprise ?',
    help: 'Annuaire professionnel, liste des artisans RGE, site d’un fournisseur, mairie, presse locale…',
    options: [
      { id: 'plusieurs', label: 'Oui, plusieurs', points: 8 },
      { id: 'un', label: 'Oui, un seul', points: 4 },
      { id: 'non', label: 'Non, ou je ne sais pas', points: 0 },
    ],
    strength: 'D’autres sites sérieux parlent de toi.',
    advice: {
      title: 'Fais parler de toi sur 2 ou 3 sites sérieux',
      text: 'Commence par le plus simple : ton fournisseur, ton organisation professionnelle, la mairie, un club que tu soutiens. Un beau chantier peut aussi intéresser la presse locale. Vise quelques sites de confiance, pas cinquante annuaires inconnus.',
      link: IA_LINK,
    },
  },
  {
    id: 'google',
    theme: 'resultats',
    title: 'Quand tu cherches ton métier et ta commune sur Google, te trouves-tu ?',
    help: 'Par exemple « plombier Angers ». Fais l’essai en navigation privée, pour que ton historique ne fausse pas le résultat.',
    options: [
      { id: 'premiere', label: 'Oui, sur la carte ou en première page', points: 8 },
      { id: 'loin', label: 'Oui, mais plus loin', points: 4 },
      { id: 'non', label: 'Non, je ne me vois pas', points: 0 },
      { id: 'jamais', label: 'Je n’ai jamais essayé', points: 0 },
    ],
    strength: 'On te trouve sur Google avec ton métier et ta commune.',
    advice: {
      title: 'Refais la recherche dans deux mois',
      text: 'Note ta place aujourd’hui avec ton métier et tes trois communes principales, corrige d’abord les points ci-dessus, puis recommence. Google classe les entreprises locales selon la pertinence, la distance et la notoriété : le résultat change selon l’endroit d’où l’on cherche.',
      link: FICHE_LINK,
    },
    adviceByOption: {
      jamais: {
        title: 'Cherche-toi sur Google comme un client',
        text: 'Ouvre une fenêtre de navigation privée et tape ton métier suivi de ta commune. Regarde qui sort sur la carte et ce que ces entreprises ont de plus que toi : photos, avis, services détaillés. Tu sauras tout de suite quoi améliorer.',
        link: FICHE_LINK,
      },
    },
  },
  {
    id: 'ia',
    theme: 'resultats',
    title: 'Quand on demande un artisan de ton métier et de ta commune à ChatGPT ou Gemini, es-tu cité ?',
    help: 'Par exemple : « Quel couvreur me conseilles-tu à Limoges ? »',
    options: [
      { id: 'oui', label: 'Oui, je suis cité', points: 8 },
      { id: 'non', label: 'Non, je ne suis pas cité', points: 0 },
      { id: 'jamais', label: 'Je n’ai jamais essayé', points: 0 },
    ],
    strength: 'Au moins une IA cite ton entreprise.',
    advice: {
      title: 'Donne aux IA de quoi parler de toi',
      text: 'Elles s’appuient sur ce qu’elles trouvent en ligne : sites, fiches, avis, annuaires. Des informations claires et identiques partout augmentent tes chances. Personne ne peut te garantir une place dans leurs réponses, et elles changent d’une fois à l’autre.',
      link: IA_LINK,
    },
    adviceByOption: {
      jamais: {
        title: 'Pose la question à ChatGPT et à Gemini',
        text: 'Demande-leur un artisan de ton métier dans ta commune, plusieurs fois et avec des mots différents. Note qui est cité et, si elles sont données, les sources utilisées. Ce sont souvent les sites où il est utile d’apparaître.',
        link: IA_LINK,
      },
    },
  },
]

/** Réponses : identifiant de question → identifiant de réponse. */
export type Answers = Record<string, string>

export function isSkipped(question: QuizQuestion, answers: Answers): boolean {
  return question.skipIf !== undefined && answers[question.skipIf.question] === question.skipIf.option
}

export function activeQuestions(answers: Answers): QuizQuestion[] {
  return QUESTIONS.filter((q) => !isSkipped(q, answers))
}

export function maxPoints(question: QuizQuestion): number {
  return Math.max(...question.options.map((o) => o.points))
}

function pointsFor(question: QuizQuestion, answers: Answers): number {
  if (isSkipped(question, answers)) return 0
  return question.options.find((o) => o.id === answers[question.id])?.points ?? 0
}

export type Level = { min: number; label: string; text: string; color: string }

/** Du plus haut au plus bas. */
export const LEVELS: Level[] = [
  {
    min: 70,
    label: 'Tu as de bonnes bases',
    text: 'D’après tes réponses, un client a de bonnes chances de tomber sur toi. Garde le rythme : c’est la régularité qui compte.',
    color: '#166534',
  },
  {
    min: 40,
    label: 'Tu es sur la bonne voie',
    text: 'D’après tes réponses, on peut te trouver, mais des clients peuvent encore passer à côté. Quelques actions simples peuvent aider.',
    color: '#b45309',
  },
  {
    min: 0,
    label: 'Tu es difficile à trouver',
    text: 'D’après tes réponses, un client qui ne te connaît pas aura du mal à tomber sur toi. Bonne nouvelle : les premières actions sont gratuites.',
    color: '#b91c1c',
  },
]

export type QuizResult = {
  score: number
  level: Level
  themes: { id: ThemeId; label: string; points: number; max: number }[]
  strengths: string[]
  /** Conseils, du plus utile au moins utile. */
  advices: (Advice & { id: string })[]
}

export function computeResult(answers: Answers): QuizResult {
  const active = activeQuestions(answers)
  const score = QUESTIONS.reduce((sum, q) => sum + pointsFor(q, answers), 0)

  // Une question sautée n'a pas de conseil propre, mais ses points perdus
  // comptent dans la priorité de la question qui l'a fait sauter.
  const lostPoints = (question: QuizQuestion) =>
    QUESTIONS.filter((q) => q.id === question.id || (isSkipped(q, answers) && q.skipIf?.question === question.id)).reduce(
      (sum, q) => sum + maxPoints(q) - pointsFor(q, answers),
      0
    )

  return {
    score,
    level: LEVELS.find((l) => score >= l.min) ?? LEVELS[LEVELS.length - 1],
    themes: THEMES.map((theme) => {
      const questions = QUESTIONS.filter((q) => q.theme === theme.id)
      return {
        ...theme,
        points: questions.reduce((sum, q) => sum + pointsFor(q, answers), 0),
        max: questions.reduce((sum, q) => sum + maxPoints(q), 0),
      }
    }),
    strengths: active.filter((q) => pointsFor(q, answers) === maxPoints(q)).map((q) => q.strength),
    advices: active
      .filter((q) => pointsFor(q, answers) < maxPoints(q))
      // Les vérifications (Google, IA) viennent après les actions qui font bouger le résultat.
      .sort(
        (a, b) =>
          Number(a.theme === 'resultats') - Number(b.theme === 'resultats') || lostPoints(b) - lostPoints(a)
      )
      .map((q) => ({ id: q.id, ...(q.adviceByOption?.[answers[q.id]] ?? q.advice) })),
  }
}
