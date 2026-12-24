import type { FaqItem } from './content'

/** Page qui liste tous les modèles à télécharger. */
export const MODELES_PATH = '/modeles'

/** Date de la dernière vérification des mentions sur les sources officielles. */
export const MODELES_CHECKED_AT = '2026-12-24'

export type ModeleFile = {
  /** Nom du fichier dans public/modeles/, fabriqué par scripts/modeles/generer.py. */
  file: string
  label: string
  hint: string
  format: 'Excel' | 'Word' | 'PDF'
}

export type Modele = {
  slug: string
  title: string
  /** Titre court, pour les cartes et le fil d'Ariane. */
  name: string
  seoTitle: string
  description: string
  /** Réponse courte affichée sous le titre. */
  intro: string
  files: ModeleFile[]
  preview: { src: string; alt: string; width: number; height: number }
  steps: string[]
  /** Blocs de contenu. Le texte entre ** passe en gras. */
  sections: { heading: string; intro?: string; items: string[] }[]
  /** Texte à copier-coller (e-mail, SMS). */
  copy?: { heading: string; intro: string; text: string }[]
  faq: FaqItem[]
  sources: { label: string; url: string }[]
  /** Articles liés. Un article pas encore publié n'apparaît pas. */
  posts: string[]
}

const A4 = { width: 910, height: 1287 }

export const MODELES: Modele[] = [
  {
    slug: 'devis',
    name: 'Modèle de devis',
    title: 'Modèle de devis gratuit pour artisan (Excel)',
    seoTitle: 'Modèle de devis artisan gratuit 2027 (Excel)',
    description:
      'Modèle de devis bâtiment gratuit à télécharger : totaux et TVA calculés, déchets, assurance, acompte et formulaire de rétractation. Mentions vérifiées.',
    intro:
      'Un fichier Excel prêt à remplir, avec ou sans TVA. Il calcule les totaux, te signale ce qui manque et contient les annexes à donner à un particulier : droit de rétractation, formulaire et pièces remplacées.',
    files: [
      { file: 'modele-devis-artisan.xlsx', label: 'Télécharger le devis', hint: 'À remplir, avec calculs automatiques', format: 'Excel' },
      { file: 'exemple-devis-artisan.pdf', label: 'Voir un exemple rempli', hint: 'Entreprise et client inventés', format: 'PDF' },
    ],
    preview: { src: '/modeles/apercus/devis.png', alt: 'Première page d’un devis rempli pour le remplacement d’une douche', ...A4 },
    steps: [
      'Remplis la feuille « Mes infos » **une seule fois** : entreprise, TVA, assurance, médiateur. Enregistre : c’est ton modèle.',
      'Pour chaque client, fais une copie et remplis la feuille « Devis ». Les cases jaunes sont obligatoires.',
      'Regarde le contrôle à droite : il te dit ce qui manque. Il ne s’imprime pas.',
      'Enregistre en PDF et envoie le devis avec ton **attestation d’assurance**.',
    ],
    sections: [
      {
        heading: 'Quelles mentions sont déjà prévues ?',
        items: [
          '**Le devis** : date, durée de validité, gratuit ou payant.',
          '**Toi et ton client** : noms, adresses, SIRET, adresse du chantier.',
          '**Les travaux** : détail, quantités, prix unitaires, date de début et durée.',
          '**La main-d’œuvre** : taux horaire TTC, façon de compter le temps, déplacement.',
          '**Les totaux** : HT, TVA par taux et TTC, ou la mention de franchise de TVA.',
          '**Les déchets** : quantité estimée, tri et enlèvement, lieu de dépôt, coût.',
          '**L’assurance** : assureur, contrat et zone couverte.',
          '**Le médiateur** de la consommation, pour un client particulier.',
          '**La TVA à 10 % ou 5,5 %** : la phrase que le client certifie en signant, à la place de l’ancienne attestation.',
        ],
      },
      {
        heading: 'Le client signe chez lui ou à distance ?',
        intro: 'Donne-lui aussi la feuille « Annexes client ». Dans ce cas :',
        items: [
          'il a **14 jours** pour se rétracter, à partir du lendemain de la signature ;',
          's’il signe chez lui, tu ne peux **rien encaisser pendant 7 jours** ;',
          'pour commencer avant la fin des 14 jours, il te faut sa **demande écrite** ;',
          'un dépannage urgent qu’il t’a demandé n’est pas concerné.',
        ],
      },
      {
        heading: 'Quand ce modèle ne suffit pas',
        items: [
          '**Travaux aidés** (MaPrimeRénov’, CEE, éco-PTZ) : chaque aide a ses propres mentions, et ton certificat RGE doit être joint.',
          '**Marché public, copropriété, maison individuelle** : ces contrats ont leurs propres règles.',
        ],
      },
    ],
    faq: [
      {
        question: 'Le modèle marche-t-il pour un micro-entrepreneur ?',
        answer:
          'Oui. Choisis « Franchise de TVA » dans la feuille « Mes infos » : la TVA disparaît des calculs et la mention « TVA non applicable, art. 293 B du CGI » s’affiche. Cette mention reste admise jusqu’au 30 juin 2028, même si la règle change de code au 1er janvier 2027.',
      },
      {
        question: 'Puis-je l’ouvrir sans Excel ?',
        answer:
          'Il est au format .xlsx, que LibreOffice (gratuit) et Google Sheets savent aussi ouvrir. On l’a testé avec LibreOffice. La mise en page peut bouger un peu d’un logiciel à l’autre : vérifie le PDF avant de l’envoyer.',
      },
      {
        question: 'Comment faire une remise ?',
        answer: 'Ajoute une ligne « Remise » avec un prix négatif et le même taux de TVA que les travaux concernés.',
      },
      {
        question: 'Mes informations sont-elles envoyées quelque part ?',
        answer: 'Non. Tu télécharges le fichier et tu le remplis sur ton appareil. On ne te demande ni e-mail ni inscription.',
      },
    ],
    sources: [
      { label: 'Service Public, devis de travaux (vérifié le 16 octobre 2026)', url: 'https://www.service-public.gouv.fr/particuliers/actualites/A16830' },
      { label: 'Service Public Entreprendre, médiateur de la consommation', url: 'https://www.service-public.gouv.fr/entreprendre/vosdroits/F33338' },
      { label: 'Service Public Entreprendre, garantie décennale', url: 'https://www.service-public.gouv.fr/entreprendre/vosdroits/F2034' },
      { label: 'BOFiP, mentions pour la TVA à taux réduit', url: 'https://bofip.impots.gouv.fr/bofip/14834-PGP.html/identifiant=BOI-LETTRE-000280-20260909' },
      { label: 'FFB, mentions déchets dans les devis', url: 'https://www.ffbatiment.fr/gestion-entreprise/devis-publicite-relations-clients/devis-bon-de-commande/dossier/mentions-dechets-dans-les-devis-de-travaux' },
      { label: 'FFB, droit de rétractation', url: 'https://www.ffbatiment.fr/actualites-batiment/actualite/droit-de-retractation' },
    ],
    posts: ['devis-artisan-mentions-obligatoires', 'acompte-artisan-combien-quand', 'tva-travaux-taux-reduit-artisan'],
  },
  {
    slug: 'facture',
    name: 'Modèle de facture',
    title: 'Modèle de facture gratuit pour artisan (Excel)',
    seoTitle: 'Modèle de facture artisan gratuit 2027 (Excel)',
    description:
      'Modèle de facture bâtiment gratuit : acomptes, TVA, franchise, autoliquidation, avec les nouvelles mentions de 2027. Et jusqu’à quand tu peux l’utiliser.',
    intro:
      'Un fichier Excel pour tes factures, factures d’acompte, factures de solde et avoirs. Il calcule la TVA, déduit les acomptes et contient déjà les nouvelles mentions prévues au 1er septembre 2027.',
    files: [
      { file: 'modele-facture-artisan.xlsx', label: 'Télécharger la facture', hint: 'À remplir, avec calculs automatiques', format: 'Excel' },
      { file: 'exemple-facture-artisan.pdf', label: 'Voir un exemple rempli', hint: 'Entreprise et client inventés', format: 'PDF' },
    ],
    preview: { src: '/modeles/apercus/facture.png', alt: 'Facture de solde remplie, avec un acompte déduit', ...A4 },
    steps: [
      'Remplis la feuille « Mes infos » **une seule fois**, puis enregistre : c’est ton modèle.',
      'Pour chaque facture, fais une copie, choisis le type (facture, acompte, solde, avoir) et remplis les cases jaunes.',
      'Numérote tes factures **à la suite, sans trou** : 2027-001, 2027-002…',
      'Vérifie le contrôle à droite, enregistre en PDF et envoie avec ton attestation d’assurance.',
    ],
    sections: [
      {
        heading: 'Jusqu’à quand peux-tu utiliser ce modèle ?',
        items: [
          '**Clients professionnels** : jusqu’au **31 août 2027** si tu es une PME, une TPE ou une micro-entreprise. Ensuite, tes factures devront passer par une plateforme agréée. Un fichier Excel ou un PDF envoyé par e-mail ne suffira plus.',
          '**Clients particuliers** : tu pourras continuer après cette date. Mais tu devras transmettre les données de ces ventes à l’administration, avec ta plateforme.',
          '**Mairies et organismes publics** : la facture passe déjà par Chorus Pro.',
        ],
      },
      {
        heading: 'Quelles mentions sont déjà prévues ?',
        items: [
          '**La base** : numéro, date de la facture, date des travaux, noms, adresses et SIRET.',
          '**Les prix** : détail des lignes, prix unitaires HT, TVA par taux, total TTC.',
          '**Le paiement** : date limite, escompte, pénalités de retard et indemnité de 40 € pour un client professionnel.',
          '**L’assurance** : assureur, contrat et zone couverte.',
          '**Les cas particuliers** : franchise de TVA, autoliquidation en sous-traitance, garantie légale de conformité sur certains équipements.',
          '**Les 4 mentions de 2027** : SIREN du client professionnel, adresse de livraison ou du chantier, nature de l’opération, option pour les débits.',
        ],
      },
      {
        heading: 'Comment facturer un acompte, puis le solde ?',
        items: [
          'Quand tu encaisses l’acompte, fais une **facture d’acompte** avec sa TVA.',
          'À la fin, choisis « Facture de solde » et mets **tout le chantier** dans le tableau.',
          'Reporte l’acompte (HT et TVA) dans la partie prévue : le reste à payer se calcule seul, et la TVA n’est pas comptée deux fois.',
        ],
      },
    ],
    faq: [
      {
        question: 'Une facture est-elle obligatoire pour un particulier ?',
        answer:
          'Pour une prestation de services, une note est obligatoire dès que le montant dépasse 25 € TTC. En dessous, elle l’est si le client la demande.',
      },
      {
        question: 'Comment corriger une facture déjà envoyée ?',
        answer:
          'Ne la modifie pas. Fais un avoir : choisis « Avoir » en haut du modèle, mets des prix négatifs, rappelle le numéro de la facture d’origine, puis refais une facture correcte avec un nouveau numéro.',
      },
      {
        question: 'Quelle mention mettre si je suis en franchise de TVA ?',
        answer:
          '« TVA non applicable, art. 293 B du CGI ». Le modèle l’ajoute tout seul. Le texte de loi change de code au 1er janvier 2027, mais l’administration admet les anciennes références sur les factures jusqu’au 30 juin 2028.',
      },
      {
        question: 'Je suis sous-traitant : que dois-je changer ?',
        answer:
          'Si ton client est une entreprise du bâtiment et que tu factures normalement la TVA, mets l’option « autoliquidation » sur « Oui », à droite de la facture. La TVA passe à zéro et la mention s’affiche. Les deux numéros de TVA doivent figurer sur la facture.',
      },
    ],
    sources: [
      { label: 'Service Public Entreprendre, mentions d’une facture (vérifié le 11 août 2026)', url: 'https://www.service-public.gouv.fr/entreprendre/vosdroits/F31808' },
      { label: 'Service Public Entreprendre, tout savoir sur la facturation', url: 'https://www.service-public.gouv.fr/entreprendre/vosdroits/F23208' },
      { label: 'Service Public Entreprendre, délais de paiement et pénalités', url: 'https://www.service-public.gouv.fr/entreprendre/vosdroits/F23211' },
      { label: 'BOFiP, anciennes références de TVA admises jusqu’au 30 juin 2028', url: 'https://bofip.impots.gouv.fr/bofip/15140-PGP.html/ACTU-2026-00126' },
    ],
    posts: ['facturation-electronique-artisans', 'acompte-artisan-combien-quand', 'sous-traitance-batiment-regles'],
  },
  {
    slug: 'relance-impaye',
    name: 'Lettres de relance',
    title: 'Facture impayée : modèles de relance et de mise en demeure (Word)',
    seoTitle: 'Relance facture impayée : modèles gratuits pour artisan',
    description:
      'Relance amicale, relance ferme et mise en demeure de payer : 4 lettres Word gratuites pour artisan, pour un client particulier ou professionnel.',
    intro:
      'Quatre lettres à envoyer dans l’ordre, de la relance amicale à la mise en demeure. Remplace les parties en jaune, relis, envoie. Pour la première relance, un e-mail prêt à copier est plus bas.',
    files: [
      { file: 'relance-1-amicale.docx', label: '1. Relance amicale', hint: 'Quelques jours après la date limite', format: 'Word' },
      { file: 'relance-2-ferme.docx', label: '2. Relance ferme', hint: 'Une à deux semaines plus tard', format: 'Word' },
      { file: 'mise-en-demeure-client-particulier.docx', label: '3. Mise en demeure, particulier', hint: 'En recommandé avec accusé de réception', format: 'Word' },
      { file: 'mise-en-demeure-client-professionnel.docx', label: '3. Mise en demeure, professionnel', hint: 'Avec pénalités et indemnité de 40 €', format: 'Word' },
    ],
    preview: { src: '/modeles/apercus/relance-impaye.png', alt: 'Lettre de mise en demeure de payer, avec les parties à remplir en jaune', ...A4 },
    steps: [
      '**Appelle d’abord.** Un oubli se règle souvent en deux minutes.',
      'Envoie la **relance amicale** par e-mail, avec la facture en pièce jointe.',
      'Sans réponse après une à deux semaines, envoie la **relance ferme**.',
      'Toujours rien ? Envoie la **mise en demeure en recommandé avec accusé de réception**. Garde une copie de tout.',
    ],
    copy: [
      {
        heading: 'Première relance, à copier dans un e-mail',
        intro: 'Remplace les parties entre crochets.',
        text: `Objet : facture n° [numéro], rappel

Bonjour,

Sauf erreur de ma part, la facture n° [numéro] du [date], d'un montant de [montant] € TTC, n'est pas encore réglée. Elle était à payer avant le [date limite].

Pouvez-vous faire le règlement avant le [nouvelle date] ? Je vous remets la facture en pièce jointe, avec mes coordonnées bancaires.

Si vous avez déjà payé, ne tenez pas compte de ce message. Et si quelque chose bloque, appelez-moi au [téléphone].

Cordialement,
[Ton nom et ton entreprise]`,
      },
    ],
    sections: [
      {
        heading: 'Particulier ou professionnel : quelle différence ?',
        items: [
          '**Client professionnel** : tu peux demander des pénalités de retard et une indemnité de **40 € par facture**, sans rappel préalable.',
          '**Client particulier** : pas d’indemnité de 40 €. La mise en demeure fait courir des intérêts au taux légal.',
          '**Délai pour agir en justice** : en principe 2 ans contre un particulier, 5 ans contre un professionnel. Une lettre de relance n’arrête pas ce délai.',
        ],
      },
      {
        heading: 'Que joindre à la mise en demeure ?',
        items: ['Le devis signé ou le bon de commande.', 'La facture impayée.', 'Les relances déjà envoyées.', 'Le procès-verbal de réception, si tu en as un.'],
      },
    ],
    faq: [
      {
        question: 'La mise en demeure est-elle obligatoire ?',
        answer:
          'Elle est fortement conseillée : elle prouve que tu as réclamé ton argent et tenté de régler l’affaire à l’amiable avant de demander une injonction de payer. Face à un professionnel, les pénalités de retard sont dues même sans elle.',
      },
      {
        question: 'Quel délai laisser au client pour payer ?',
        answer: 'La loi ne fixe pas de durée précise. Huit à quinze jours, c’est l’usage. L’important est d’écrire un délai clair.',
      },
      {
        question: 'Que faire si le client conteste les travaux ?',
        answer:
          'Réponds par écrit et propose une visite avant d’aller plus loin. L’injonction de payer est moins adaptée quand la dette est contestée.',
      },
    ],
    sources: [
      { label: 'Service Public Entreprendre, délais de paiement et pénalités (vérifié le 7 août 2026)', url: 'https://www.service-public.gouv.fr/entreprendre/vosdroits/F23211' },
      { label: 'Service Public, recouvrement d’une dette (vérifié le 1er septembre 2026)', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1746' },
      { label: 'Service Public Entreprendre, médiateur de la consommation', url: 'https://www.service-public.gouv.fr/entreprendre/vosdroits/F33338' },
    ],
    posts: ['client-qui-ne-paie-pas-artisan'],
  },
  {
    slug: 'pv-reception',
    name: 'PV de réception de travaux',
    title: 'Modèle de procès-verbal de réception de travaux (Word et PDF)',
    seoTitle: 'PV de réception de travaux : modèle gratuit (Word, PDF)',
    description:
      'Procès-verbal de réception de chantier gratuit, à remplir sur ordinateur ou au stylo : avec ou sans réserves, et la levée des réserves en deuxième page.',
    intro:
      'Une page à signer avec ton client à la fin du chantier, avec ou sans réserves. La deuxième page sert à constater que les défauts ont été corrigés. À remplir sur ordinateur, ou à imprimer et à remplir au stylo.',
    files: [
      { file: 'pv-reception-travaux.docx', label: 'Version à remplir sur ordinateur', hint: 'Parties à compléter en jaune', format: 'Word' },
      { file: 'pv-reception-travaux-a-imprimer.pdf', label: 'Version à imprimer', hint: 'À remplir au stylo sur le chantier', format: 'PDF' },
    ],
    preview: { src: '/modeles/apercus/pv-reception.png', alt: 'Procès-verbal de réception de travaux, avec le tableau des réserves', ...A4 },
    steps: [
      'Imprime la première page en **deux exemplaires** : un pour toi, un pour le client.',
      'Fais le tour du chantier **avec le client** et teste ce qui se teste.',
      'Coche « sans réserve » ou « avec réserves ». Note chaque défaut avec son **endroit précis** et une date de correction.',
      'Datez et signez **tous les deux**. Après les corrections, faites signer la page « Levée des réserves ».',
    ],
    sections: [
      {
        heading: 'Pourquoi faire signer ce papier ?',
        items: [
          'Sa date fait démarrer les garanties de **1 an, 2 ans et 10 ans**.',
          'Les défauts visibles que le client n’a pas notés sont considérés comme **acceptés**.',
          'Il montre que le client a accepté les travaux, ce qui t’aide à réclamer le solde.',
        ],
      },
      {
        heading: 'Comment écrire une bonne réserve ?',
        items: [
          '**À éviter** : « finitions à revoir ».',
          '**Mieux** : « rayure de 5 cm sur la porte de la chambre 2, côté couloir ».',
          'Ajoute toujours les travaux à faire et une date, décidés ensemble.',
        ],
      },
    ],
    faq: [
      {
        question: 'Que faire si le client refuse de signer ?',
        answer:
          'Demande-lui ses raisons par écrit : le modèle a une case pour ça. Si les travaux sont finis et que son refus te paraît injustifié, invite-le par lettre recommandée à une nouvelle visite. En dernier recours, un juge peut prononcer la réception.',
      },
      {
        question: 'La levée des réserves change-t-elle la durée des garanties ?',
        answer: 'Non. Les garanties partent de la date de réception, pas de la date de correction des défauts.',
      },
      {
        question: 'Faut-il un PV pour un petit chantier ?',
        answer: 'C’est conseillé dès que tu poses ou construis quelque chose. Cela prend dix minutes et te donne une date claire.',
      },
    ],
    sources: [
      { label: 'Service Public, garanties après la réception des travaux (vérifié le 25 septembre 2026)', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2958' },
      { label: 'Institut national de la consommation, procès-verbal de réception', url: 'https://www.inc-conso.fr/content/reception-des-travaux-de-nouveaux-outils-pour-rediger-le-proces-verbal' },
      { label: 'Service Public Entreprendre, garantie décennale', url: 'https://www.service-public.gouv.fr/entreprendre/vosdroits/F2034' },
    ],
    posts: ['reception-chantier-garanties-artisan', 'assurance-decennale-artisan'],
  },
]

export function getModele(slug: string): Modele | undefined {
  return MODELES.find((m) => m.slug === slug)
}

/** Modèle à proposer au bas d'un article : le premier qui cite cet article. */
export function getModeleForPost(postSlug: string): Modele | undefined {
  return MODELES.find((m) => m.posts[0] === postSlug) ?? MODELES.find((m) => m.posts.includes(postSlug))
}
