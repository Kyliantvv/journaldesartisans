import { CalculateurTva } from '@/components/outils/CalculateurTva'
import { metadataOutil, OutilPage } from '@/components/outils/OutilPage'

const SEO = {
  slug: 'calculateur-tva-travaux',
  titre: 'Calculateur TVA travaux 2027 : 5,5 %, 10 % ou 20 % ?',
  description:
    'Trouve le taux de TVA de chaque poste de travaux, calcule ton devis HT et TTC, et copie la mention à faire signer au client. Règles à jour pour 2027.',
}

export const metadata = metadataOutil(SEO)

const FAQ = [
  {
    question: 'Quel taux de TVA pour des travaux dans une maison de plus de 2 ans ?',
    answer:
      '10 % pour l’amélioration, l’aménagement et l’entretien. 5,5 % pour la rénovation énergétique, si le matériel atteint les performances demandées. 20 % pour les chaudières gaz ou fioul, l’électroménager, les espaces verts et les agrandissements de plus de 10 %.',
  },
  {
    question: 'Faut-il être RGE pour facturer à 5,5 % ?',
    answer:
      'Non, le label RGE n’est pas exigé pour la TVA à 5,5 % sur la rénovation énergétique. Il l’est en revanche pour que ton client touche des aides comme MaPrimeRénov’. Pour les panneaux solaires, l’installateur doit être certifié ou qualifié.',
  },
  {
    question: 'Le client a acheté le matériel lui-même : quelle TVA ?',
    answer:
      'Il paie 20 % sur son achat. Toi, tu factures seulement la pose, au taux réduit si le logement et les travaux y donnent droit.',
  },
  {
    question: 'Quelle TVA quand je suis sous-traitant ?',
    answer:
      'Le plus souvent, tu factures sans TVA et tu écris « autoliquidation » sur ta facture : c’est l’entreprise principale, si elle est soumise à la TVA, qui la déclare. Ce calculateur sert aux factures adressées au client final.',
  },
  {
    question: 'Qui paie si le taux réduit a été appliqué à tort ?',
    answer:
      'L’administration te réclame la différence. Si l’erreur vient d’une information fausse que le client a signée, il est tenu de payer avec toi. Garde donc le devis signé avec ta comptabilité.',
  },
]

export default function Page() {
  return (
    <OutilPage
      seo={SEO}
      nom="TVA travaux"
      titre="Trouve la bonne TVA pour tes travaux"
      enBref={
        <>
          Dans un logement de plus de 2 ans, c&apos;est <strong>10 %</strong> pour la rénovation courante et{' '}
          <strong>5,5 %</strong> pour les économies d&apos;énergie. Le reste est à <strong>20 %</strong>. Ajoute tes postes :
          tu obtiens le taux de chacun et le total du devis.
        </>
      }
      calculateur={<CalculateurTva />}
      faq={FAQ}
      articles={['tva-travaux-taux-reduit-artisan', 'devis-artisan-mentions-obligatoires', 'sous-traitance-batiment-regles']}
      sources={
        <>
          <a href="https://www.impots.gouv.fr/professionnel/questions/quel-taux-de-tva-appliquer-pour-les-travaux-realises-dans-les-logements">
            impots.gouv.fr
          </a>
          , <a href="https://entreprendre.service-public.gouv.fr/vosdroits/F23568">Service Public Entreprendre</a>,{' '}
          <a href="https://bofip.impots.gouv.fr/bofip/1742-PGP.html/identifiant=BOI-TVA-LIQ-30-20-90-40-20260909">
            BOFiP du 9 septembre 2026
          </a>
          , <a href="https://www.capeb.fr/www/capeb/media//herault/document/tva2026.pdf">Capeb</a> et{' '}
          <a href="https://www.batiweb.com/actualites/legislation/tva-travaux-neuf-ancien-30260">Batiweb</a>
        </>
      }
    >
      <h2>Quels taux au 1er janvier 2027 ?</h2>
      <p>
        <strong>Les taux des travaux ne changent pas.</strong> Au 24 décembre 2026, la loi de finances pour 2027 est votée
        mais encore examinée par le Conseil constitutionnel, et nous n&apos;y avons trouvé aucune mesure annoncée sur la TVA
        des travaux de rénovation. On mettra cette page à jour si cela bouge.
      </p>
      <p>
        Ce qui change, c&apos;est la <strong>numérotation des textes</strong> : la TVA passe du Code général des impôts au
        Code des impositions sur les biens et services. Tes anciennes mentions restent acceptées jusqu&apos;au 30 juin 2028.
      </p>
      <table>
        <thead>
          <tr>
            <th>Taux</th>
            <th>Pour quoi ?</th>
            <th>Antilles, Réunion</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>5,5 %</td>
            <td>Rénovation énergétique, logement de plus de 2 ans</td>
            <td>2,1 %</td>
          </tr>
          <tr>
            <td>10 %</td>
            <td>Amélioration, aménagement, entretien, logement de plus de 2 ans</td>
            <td>2,1 %</td>
          </tr>
          <tr>
            <td>20 %</td>
            <td>Neuf, agrandissement, local professionnel, chaudière gaz ou fioul</td>
            <td>8,5 %</td>
          </tr>
        </tbody>
      </table>
      <p>
        En Guyane et à Mayotte, la TVA ne s&apos;applique pas. En Corse, certains travaux immobiliers ont un taux
        particulier : vérifie avec ton comptable.
      </p>

      <h2>Pourquoi séparer les lignes du devis ?</h2>
      <p>
        Parce que chaque poste garde son taux. Si tu mélanges tout sur une seule ligne, tu risques d&apos;appliquer le taux le
        plus haut à l&apos;ensemble, ou de te faire redresser. Le calculateur additionne les postes par taux, comme sur une
        facture.
      </p>

      <h2>Attention en immeuble collectif</h2>
      <p>
        Pour les gros équipements communs, comme un chauffage collectif, une pompe à chaleur collective ou un ascenseur, la
        fourniture est en général à 20 %, même quand la pose est au taux réduit. Vérifie ce cas avant de chiffrer.
      </p>
    </OutilPage>
  )
}
