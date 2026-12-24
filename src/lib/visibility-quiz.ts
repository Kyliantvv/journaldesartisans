/**
 * Quiz « Es-tu trouvable ? » : questions, barème et conseils.
 * Le score vient uniquement des réponses de l'artisan, rien n'est analysé.
 * Les points maximum de toutes les questions font 100. Le quiz est exigeant, mais
 * juste : chaque point perdu correspond à un conseil que l'artisan peut suivre.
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
    title: 'Où en est ta fiche d’établissement Google ?',
    help: 'C’est l’encadré avec tes horaires, ton téléphone et tes avis, qui apparaît aussi sur Google Maps. Complète veut dire : validée, bon métier, communes, horaires, téléphone, services et description.',
    options: [
      { id: 'complete', label: 'Complète, et je l’ai relue ces 3 derniers mois', points: 9 },
      { id: 'ancienne', label: 'Complète, mais je ne l’ai pas relue depuis longtemps', points: 5 },
      { id: 'partielle', label: 'Il manque des informations', points: 2 },
      { id: 'non', label: 'Je n’en ai pas, ou je ne sais pas', points: 0 },
    ],
    strength: 'Ta fiche Google est complète et relue récemment.',
    advice: {
      title: 'Complète ta fiche Google',
      text: 'Vérifie ton métier principal, tes communes d’intervention, tes horaires, ton téléphone et la liste de tes services. Google explique qu’une fiche complète et détaillée l’aide à la faire correspondre aux bonnes recherches.',
      link: FICHE_LINK,
    },
    adviceByOption: {
      ancienne: {
        title: 'Relis ta fiche Google une fois par trimestre',
        text: 'Contrôle surtout ton téléphone, tes horaires et tes communes, puis ajoute les services que tu proposes depuis ta dernière visite. Un horaire faux ou un vieux numéro te fait perdre un appel sans que tu le saches.',
        link: FICHE_LINK,
      },
      non: {
        title: 'Crée ta fiche Google, c’est la priorité',
        text: 'Elle est gratuite, et c’est elle qui peut te faire apparaître sur Google Maps. Cherche d’abord le nom de ton entreprise : une fiche existe peut-être déjà, il suffit alors de la revendiquer. Ajoute ensuite des photos de chantier et demande tes premiers avis.',
        link: FICHE_LINK,
      },
    },
  },
  {
    id: 'photos',
    theme: 'fiche',
    title: 'De quand date ta dernière photo de chantier ajoutée sur ta fiche Google ?',
    skipIf: { question: 'fiche', option: 'non' },
    options: [
      { id: 'mois', label: 'Moins d’un mois', points: 5 },
      { id: 'trimestre', label: 'Entre 1 et 3 mois', points: 3 },
      { id: 'anciennes', label: 'Plus de 3 mois', points: 1 },
      { id: 'non', label: 'Je n’ai mis aucune photo de chantier', points: 0 },
    ],
    strength: 'Tu montres tes chantiers récents sur ta fiche.',
    advice: {
      title: 'Ajoute des photos à chaque fin de chantier',
      text: 'Deux ou trois photos suffisent, avec un avant/après quand c’est possible. Le client voit que tu travailles et ce que tu sais faire. Demande toujours son accord au propriétaire avant de publier.',
      link: FICHE_LINK,
    },
  },
  {
    id: 'avis-nombre',
    theme: 'fiche',
    title: 'Combien d’avis Google as-tu au total ?',
    skipIf: { question: 'fiche', option: 'non' },
    options: [
      { id: 'cinquante', label: '50 ou plus', points: 6 },
      { id: 'vingt', label: 'Entre 20 et 49', points: 4 },
      { id: 'cinq', label: 'Entre 5 et 19', points: 2 },
      { id: 'peu', label: 'Moins de 5, ou je ne sais pas', points: 0 },
    ],
    strength: 'Tu as un bon nombre d’avis.',
    advice: {
      title: 'Fais grimper ton nombre d’avis',
      text: 'Google tient compte du nombre d’avis dans son classement local. Regarde combien en ont les trois premiers de ta commune : c’est ton vrai objectif. Tu peux aussi écrire à d’anciens clients, sans rien leur offrir en échange, car Google l’interdit.',
      link: AVIS_LINK,
    },
  },
  {
    id: 'avis-recents',
    theme: 'fiche',
    title: 'De quand date ton dernier avis Google ?',
    skipIf: { question: 'fiche', option: 'non' },
    options: [
      { id: 'mois', label: 'Moins d’un mois', points: 8 },
      { id: 'trimestre', label: 'Entre 1 et 3 mois', points: 4 },
      { id: 'annee', label: 'Entre 3 mois et 1 an', points: 1 },
      { id: 'vieux', label: 'Plus d’un an, aucun avis, ou je ne sais pas', points: 0 },
    ],
    strength: 'Tu reçois des avis régulièrement.',
    advice: {
      title: 'Demande un avis à la fin de chaque chantier',
      text: 'Envoie le lien direct de ta fiche par SMS le jour où tu termines, quand le client est content. Propose-le à tous tes clients, sans dicter le texte. Des avis récents rassurent plus qu’une série qui s’arrête il y a deux ans.',
      link: AVIS_LINK,
    },
  },
  {
    id: 'reponses',
    theme: 'fiche',
    title: 'Réponds-tu aux avis que tu reçois ?',
    skipIf: { question: 'fiche', option: 'non' },
    options: [
      { id: 'semaine', label: 'À tous, dans la semaine', points: 5 },
      { id: 'tous', label: 'À tous, mais souvent en retard', points: 3 },
      { id: 'parfois', label: 'À quelques-uns seulement', points: 1 },
      { id: 'non', label: 'Non, ou je n’ai pas encore d’avis', points: 0 },
    ],
    strength: 'Tu réponds vite à tous tes avis.',
    advice: {
      title: 'Réponds à tous tes avis dans la semaine',
      text: 'Même aux bons : deux phrases suffisent, un merci et un mot sur le chantier. Pour un avis négatif, reste calme et propose une solution. Les futurs clients lisent aussi ta façon de répondre.',
      link: AVIS_LINK,
    },
  },
  {
    id: 'site',
    theme: 'site',
    title: 'As-tu un site internet pour ton entreprise ?',
    help: 'Une page Facebook ou Instagram ne compte pas comme un site.',
    options: [
      { id: 'jour', label: 'Oui, mis à jour ces 6 derniers mois', points: 6 },
      { id: 'ancien', label: 'Oui, mais personne n’y a touché depuis plus longtemps', points: 2 },
      { id: 'non', label: 'Non', points: 0 },
    ],
    strength: 'Tu as un site à jour.',
    advice: {
      title: 'Remets ton site à jour',
      text: 'Commence par ce qui fait perdre des clients : téléphone, communes, services que tu ne fais plus. Ajoute ensuite tes derniers chantiers avec photos.',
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
    id: 'pages',
    theme: 'site',
    title: 'Ton site a-t-il une page pour chacun de tes grands types de travaux ?',
    help: 'Par exemple, pour un plombier : une page dépannage, une page salle de bain, une page chauffage.',
    skipIf: { question: 'site', option: 'non' },
    options: [
      { id: 'toutes', label: 'Oui, une page détaillée pour chacun', points: 8 },
      { id: 'liste', label: 'Non, une seule page liste tout', points: 2 },
      { id: 'non', label: 'Mes travaux ne sont pas détaillés, ou je ne sais pas', points: 0 },
    ],
    strength: 'Chaque type de travaux a sa page sur ton site.',
    advice: {
      title: 'Crée une page par grand type de travaux',
      text: 'Un client cherche « rénovation salle de bain », pas « plomberie générale ». Sur chaque page, explique ce que tu fais, montre un ou deux chantiers et réponds aux questions qu’on te pose au téléphone : délais, étapes, garanties.',
      link: SITE_LINK,
    },
  },
  {
    id: 'communes',
    theme: 'site',
    title: 'Ton site montre-t-il dans quelles communes tu travailles ?',
    skipIf: { question: 'site', option: 'non' },
    options: [
      { id: 'chantiers', label: 'Oui, avec des chantiers réalisés et leur commune', points: 6 },
      { id: 'liste', label: 'Oui, mais juste une liste de communes', points: 2 },
      { id: 'non', label: 'Non, ou je ne sais pas', points: 0 },
    ],
    strength: 'Ton site prouve où tu travailles, avec de vrais chantiers.',
    advice: {
      title: 'Présente tes chantiers avec leur commune',
      text: 'Une photo, la commune, les travaux faits et la durée : cinq lignes suffisent, sans l’adresse ni le nom du client. C’est plus convaincant qu’une liste de villes. Évite les pages vides copiées pour chaque ville : elles n’aident ni les clients, ni Google.',
      link: SITE_LINK,
    },
  },
  {
    id: 'indexe',
    theme: 'site',
    title: 'Quand tu tapes « site:tonsite.fr » dans Google, que vois-tu ?',
    help: 'Remplace tonsite.fr par ton adresse, sans espace après les deux-points. Tu peux faire l’essai maintenant.',
    skipIf: { question: 'site', option: 'non' },
    options: [
      { id: 'toutes', label: 'Toutes mes pages importantes', points: 5 },
      { id: 'partie', label: 'Seulement une partie', points: 2 },
      { id: 'non', label: 'Rien ne sort', points: 0 },
      { id: 'inconnu', label: 'Je n’ai pas vérifié', points: 0 },
    ],
    strength: 'Google affiche bien tes pages importantes.',
    advice: {
      title: 'Vérifie que Google connaît ton site',
      text: 'Tape « site: » suivi de l’adresse de ton site dans Google. Si tes pages sortent, c’est bon signe. Pour une réponse sûre, utilise la Search Console, l’outil gratuit de Google.',
    },
    adviceByOption: {
      partie: {
        title: 'Cherche pourquoi il manque des pages dans Google',
        text: 'Cette recherche ne montre pas toujours tout. Vérifie donc chaque page importante avec l’outil d’inspection de la Search Console, gratuit : il dit si Google la connaît et, sinon, pourquoi. Pense aussi à faire un lien vers ces pages depuis ton accueil.',
      },
      non: {
        title: 'Cherche pourquoi Google n’affiche pas ton site',
        text: 'Un site très récent peut simplement ne pas encore être passé en revue. Sinon, il est peut-être bloqué par un réglage. L’outil d’inspection de la Search Console, gratuit, t’indique la raison. Demande aussi à la personne qui gère ton site.',
      },
    },
  },
  {
    id: 'mobile',
    theme: 'site',
    title: 'Sur un téléphone, ton site s’affiche-t-il vite et peut-on t’appeler en un clic ?',
    help: 'Fais l’essai en coupant le wifi, comme un client dans la rue.',
    skipIf: { question: 'site', option: 'non' },
    options: [
      { id: 'deux', label: 'Oui, les deux', points: 4 },
      { id: 'un', label: 'Un seul des deux', points: 1 },
      { id: 'non', label: 'Non, ou je n’ai pas essayé', points: 0 },
    ],
    strength: 'Ton site marche bien sur téléphone.',
    advice: {
      title: 'Rends ton site rapide et pratique sur téléphone',
      text: 'Mets ton numéro en haut de chaque page, sous forme de bouton qui lance l’appel. Si l’affichage traîne, les photos trop lourdes sont souvent en cause. PageSpeed Insights, l’outil gratuit de Google, te dit ce qui ralentit.',
      link: SITE_LINK,
    },
  },
  {
    id: 'coherence',
    theme: 'ailleurs',
    title: 'Ton nom, ton téléphone et ton métier sont-ils identiques partout en ligne ?',
    help: 'Fiche Google, site, Facebook, annuaires…',
    options: [
      { id: 'verifie', label: 'Oui, j’ai tout vérifié ces 6 derniers mois', points: 8 },
      { id: 'pense', label: 'Je pense que oui, sans avoir vérifié', points: 3 },
      { id: 'non', label: 'Non, ou je ne sais pas', points: 0 },
    ],
    strength: 'Tes informations sont les mêmes partout, et tu l’as vérifié.',
    advice: {
      title: 'Mets les mêmes informations partout',
      text: 'Cherche le nom de ton entreprise, puis ton numéro de téléphone, dans Google. Note chaque page où une information est fausse ou ancienne, et corrige-les une par une. Des informations contradictoires font hésiter les clients, et peuvent tromper les IA.',
      link: IA_LINK,
    },
  },
  {
    id: 'mentions',
    theme: 'ailleurs',
    title: 'Combien d’autres sites sérieux parlent de ton entreprise ?',
    help: 'Liste des artisans RGE, organisation professionnelle, site d’un fournisseur, mairie, presse locale…',
    options: [
      { id: 'trois', label: '3 ou plus', points: 8 },
      { id: 'un', label: '1 ou 2', points: 3 },
      { id: 'non', label: 'Aucun, ou je ne sais pas', points: 0 },
    ],
    strength: 'Plusieurs sites sérieux parlent de toi.',
    advice: {
      title: 'Fais parler de toi sur au moins 3 sites sérieux',
      text: 'Commence par le plus simple : ton fournisseur, ton organisation professionnelle, la mairie, un club que tu soutiens. Un beau chantier peut aussi intéresser la presse locale. Vise quelques sites de confiance, pas cinquante annuaires inconnus.',
      link: IA_LINK,
    },
  },
  {
    id: 'google',
    theme: 'resultats',
    title: 'Quand tu cherches ton métier et ta commune sur Google, où sors-tu ?',
    help: 'Par exemple « plombier Angers ». Fais l’essai en navigation privée, pour que ton historique ne fausse pas le résultat.',
    options: [
      { id: 'trois', label: 'Dans les 3 premiers de la carte', points: 9 },
      { id: 'premiere', label: 'En première page, mais plus bas', points: 4 },
      { id: 'loin', label: 'Plus loin, il faut me chercher', points: 1 },
      { id: 'non', label: 'Je ne me vois pas', points: 0 },
      { id: 'jamais', label: 'Je n’ai jamais essayé', points: 0 },
    ],
    strength: 'Tu sors dans les 3 premiers de la carte dans ta commune.',
    advice: {
      title: 'Compare-toi aux trois premiers de la carte',
      text: 'Regarde leurs avis, leurs photos et leurs services : l’écart avec ta fiche te dit quoi travailler. Corrige-le, puis refais la recherche dans deux mois. Google classe selon la pertinence, la distance et la notoriété : ta place change donc selon l’endroit d’où l’on cherche.',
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
    title: 'Demande un artisan de ton métier dans ta commune à ChatGPT, puis à Gemini : es-tu cité ?',
    help: 'Par exemple : « Quel couvreur me conseilles-tu à Limoges ? »',
    options: [
      { id: 'deux', label: 'Oui, par les deux', points: 8 },
      { id: 'une', label: 'Par une seule', points: 3 },
      { id: 'non', label: 'Par aucune', points: 0 },
      { id: 'jamais', label: 'Je n’ai jamais essayé', points: 0 },
    ],
    strength: 'ChatGPT et Gemini citent ton entreprise.',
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
  {
    id: 'ia-infos',
    theme: 'resultats',
    title: 'Et si tu demandes à ChatGPT ce qu’il sait de ton entreprise ?',
    help: 'Donne-lui le nom exact et ta commune, puis vérifie ton métier, ton téléphone et tes services.',
    options: [
      { id: 'juste', label: 'Tout est juste', points: 5 },
      { id: 'erreurs', label: 'Il me connaît, avec des erreurs ou des oublis', points: 2 },
      { id: 'inconnu', label: 'Il ne me connaît pas', points: 0 },
      { id: 'jamais', label: 'Je n’ai jamais essayé', points: 0 },
    ],
    strength: 'ChatGPT décrit correctement ton entreprise.',
    advice: {
      title: 'Aide ChatGPT à savoir qui tu es',
      text: 'S’il ne trouve rien, c’est souvent qu’il y a peu d’informations claires sur toi en ligne. Écris une vraie page « Qui sommes-nous » avec ton nom, ton métier, tes communes et tes qualifications, et vérifie que ton site ne bloque pas OAI-SearchBot, le robot de recherche de ChatGPT.',
      link: IA_LINK,
    },
    adviceByOption: {
      erreurs: {
        title: 'Corrige les erreurs à la source',
        text: 'Demande à ChatGPT d’où vient l’information fausse, puis va la corriger sur le site en question : annuaire, vieille page, ancienne fiche. Refais l’essai quelques semaines plus tard.',
        link: IA_LINK,
      },
      jamais: {
        title: 'Vérifie ce que ChatGPT dit de toi',
        text: 'Demande-lui ce qu’il sait de ton entreprise, avec son nom exact et ta commune. Contrôle ton métier, ton téléphone et tes services. Si quelque chose est faux, corrige-le sur le site d’où vient l’information.',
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
    min: 80,
    label: 'Tu es bien trouvable',
    text: 'D’après tes réponses, tu fais ce qu’il faut. Garde le rythme : c’est la régularité qui compte.',
    color: '#166534',
  },
  {
    min: 60,
    label: 'Tu as des bases solides',
    text: 'D’après tes réponses, on peut te trouver, mais il reste des points à corriger pour passer devant.',
    color: '#4d7c0f',
  },
  {
    min: 35,
    label: 'Des clients peuvent passer à côté de toi',
    text: 'D’après tes réponses, tu as commencé, mais il manque encore plusieurs choses pour qu’on te trouve facilement.',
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
  /** Conseils, du plus utile au moins utile. `gain` : points à récupérer ; leur somme fait 100 − score. */
  advices: (Advice & { id: string; gain: number })[]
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
      .map((q) => ({ id: q.id, gain: lostPoints(q), ...(q.adviceByOption?.[answers[q.id]] ?? q.advice) })),
  }
}
