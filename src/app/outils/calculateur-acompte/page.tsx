import { CalculateurAcompte } from '@/components/outils/CalculateurAcompte'
import { metadataOutil, OutilPage } from '@/components/outils/OutilPage'

const SEO = {
  slug: 'calculateur-acompte',
  titre: 'Calculateur d’acompte travaux et échéancier (gratuit)',
  description:
    'Calcule l’acompte de ton devis, l’échéancier de paiement et la date où tu peux encaisser : règle des 7 jours, rétractation de 14 jours, texte à copier.',
}

export const metadata = metadataOutil(SEO)

const FAQ = [
  {
    question: 'Quel est le montant maximum d’un acompte ?',
    answer:
      'Pour des travaux courants, la loi ne fixe ni minimum ni maximum. L’usage est de 20 à 30 %. Exiger la totalité avant les travaux peut être jugé abusif face à un particulier. La construction d’une maison individuelle suit ses propres règles.',
  },
  {
    question: 'Quand puis-je encaisser l’acompte d’un devis signé chez le client ?',
    answer:
      'Après 7 jours complets. Un devis signé un lundi permet un premier paiement le mardi de la semaine suivante. La règle vaut aussi pour un chèque non encaissé, et même si le client t’a demandé de venir.',
  },
  {
    question: 'Faut-il faire une facture d’acompte ?',
    answer:
      'Oui, pour chaque acompte reçu, avec la TVA si tu y es soumis. La facture finale reprend le total et déduit les sommes déjà payées.',
  },
  {
    question: 'Mon devis a plusieurs taux de TVA, comment faire ?',
    answer:
      'L’acompte se répartit entre les taux dans les mêmes proportions que le devis. Fais le calcul pour chaque taux séparément, puis additionne.',
  },
]

export default function Page() {
  return (
    <OutilPage
      seo={SEO}
      nom="Acompte"
      titre="Calcule ton acompte et ton échéancier de paiement"
      enBref={
        <>
          Un acompte tourne autour de <strong>20 à 30 % du devis</strong>. Mais si ton client particulier signe{' '}
          <strong>chez lui</strong>, tu ne peux rien encaisser pendant <strong>7 jours</strong>. Entre ton total : tu obtiens
          les montants, les dates et le texte pour ton devis.
        </>
      }
      calculateur={<CalculateurAcompte />}
      faq={FAQ}
      articles={['acompte-artisan-combien-quand', 'devis-artisan-mentions-obligatoires', 'client-qui-ne-paie-pas-artisan']}
      sources={
        <>
          <a href="https://entreprendre.service-public.gouv.fr/vosdroits/F23224">Service Public Entreprendre</a>,{' '}
          <a href="https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/vente-hors-etablissement-soyez-vigilant">DGCCRF</a>,{' '}
          <a href="https://questions.assemblee-nationale.fr/dyn/17/questions/QANR5L17QE7506">
            réponse du gouvernement du 9 décembre 2025
          </a>{' '}
          et Code de la consommation (articles L221-10, L221-18 et L221-19)
        </>
      }
    >
      <h2>Comment les dates sont-elles calculées ?</h2>
      <ul>
        <li>
          <strong>Les 7 jours sans paiement :</strong> le jour de la signature ne compte pas. On ajoute 7 jours complets, et
          tu peux encaisser le lendemain.
        </li>
        <li>
          <strong>Les 14 jours de rétractation :</strong> même départ, le lendemain de la signature. Si le dernier jour tombe
          un samedi, un dimanche ou un jour férié, le délai va jusqu&apos;au jour ouvrable suivant.
        </li>
      </ul>
      <p>
        Pendant ces 14 jours, évite de commander du matériel ou de commencer, sauf si le client te le demande{' '}
        <strong>par écrit</strong>. Et même dans ce cas, attends la fin des 7 jours pour te faire payer.
      </p>

      <h2>Quel échéancier choisir ?</h2>
      <table>
        <thead>
          <tr>
            <th>Chantier</th>
            <th>Repère</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Quelques jours, peu de fournitures</td>
            <td>0 à 20 % d&apos;acompte, puis le solde</td>
          </tr>
          <tr>
            <td>Rénovation de plusieurs semaines</td>
            <td>30 %, deux paiements intermédiaires, 10 % à la réception</td>
          </tr>
          <tr>
            <td>Matériel sur mesure (fenêtres, cuisine)</td>
            <td>30 à 40 %, en expliquant ce que l&apos;acompte finance</td>
          </tr>
        </tbody>
      </table>
      <p>
        Choisis des étapes que le client peut <strong>voir</strong> : la livraison du matériel, la fin des cloisons. Écris bien
        le mot « acompte », et pas « arrhes » : avec des arrhes, le client peut annuler en perdant seulement la somme versée.
      </p>
    </OutilPage>
  )
}
