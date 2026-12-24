import { CalculateurTauxHoraire } from '@/components/outils/CalculateurTauxHoraire'
import { metadataOutil, OutilPage } from '@/components/outils/OutilPage'

const SEO = {
  slug: 'calculateur-taux-horaire',
  titre: 'Calculateur de taux horaire artisan 2027 (gratuit)',
  description:
    'Calcule ton taux horaire d’artisan : heures facturables, charges, cotisations, marge. Prix plancher et taux conseillé, au réel ou en micro-entreprise.',
}

export const metadata = metadataOutil(SEO)

const FAQ = [
  {
    question: 'Combien d’heures un artisan seul peut-il facturer par an ?',
    answer:
      'Souvent entre 1 100 et 1 400 heures, alors qu’il en travaille 1 800 ou plus. Le reste part dans les devis, les trajets, les achats et l’administratif. Note tes heures pendant un mois pour connaître ton vrai chiffre.',
  },
  {
    question: 'Pourquoi diviser par 0,90 pour une marge de 10 % ?',
    answer:
      'Pour que la marge représente bien 10 % de ton prix de vente. Avec un coût de 50 €, 50 ÷ 0,90 donne 55,56 €. En multipliant par 1,10, tu obtiendrais 55 €, soit une marge réelle de 9 %.',
  },
  {
    question: 'Les matériaux sont-ils compris dans le taux horaire ?',
    answer:
      'Non. Les matériaux revendus au client se chiffrent à part dans le devis. Le taux horaire couvre ta main-d’œuvre et les frais de ton entreprise.',
  },
  {
    question: 'À quel moment refaire le calcul ?',
    answer:
      'Une fois par an, et à chaque grosse dépense nouvelle : un camion, une embauche, une assurance qui augmente.',
  },
]

export default function Page() {
  return (
    <OutilPage
      seo={SEO}
      nom="Taux horaire"
      titre="Calcule ton taux horaire d’artisan"
      enBref={
        <>
          Ton taux horaire, c&apos;est <strong>ce que ton entreprise te coûte en un an, toi compris, divisé par les heures que
          tu peux vraiment facturer</strong>, plus une marge. Remplace les chiffres de l&apos;exemple, un plombier seul, par
          les tiens.
        </>
      }
      calculateur={<CalculateurTauxHoraire />}
      faq={FAQ}
      articles={['calculer-taux-horaire-artisan', '5-outils-gestion-artisan', 'devis-artisan-mentions-obligatoires']}
      sources={
        <>
          <a href="https://entreprendre.service-public.gouv.fr/vosdroits/F36232">Service Public Entreprendre</a> et{' '}
          <a href="https://www.legisocial.fr/reperes-sociaux/cotisations-sociales-auto-entrepreneurs-2027.html">LégiSocial</a>{' '}
          (cotisations et seuils de la micro-entreprise). L&apos;exemple est fictif
        </>
      }
    >
      <h2>Comment le calcul est-il fait ?</h2>
      <ol>
        <li>
          <strong>Heures facturables</strong> = heures travaillées − temps non facturé.
        </li>
        <li>
          <strong>Coût de l&apos;année</strong> = ta rémunération + tes cotisations + les dépenses de l&apos;entreprise.
        </li>
        <li>
          <strong>Prix plancher</strong> = coût de l&apos;année ÷ heures facturables. En dessous, tu paies pour travailler.
        </li>
        <li>
          <strong>Taux conseillé</strong> = prix plancher augmenté de ta marge, arrondi à l&apos;euro supérieur.
        </li>
      </ol>
      <p>
        <strong>Avec l&apos;exemple :</strong> 55 000 € ÷ 1 100 heures = 50 €. Avec 10 % de marge, on arrive à 55,56 €, donc
        56 € HT de l&apos;heure.
      </p>

      <h2>Et en micro-entreprise ?</h2>
      <p>
        Tes cotisations se calculent sur ce que tu <strong>encaisses</strong>, marge comprise, et pas sur ton bénéfice. Le
        calculateur en tient compte : à dépenses égales, ton taux conseillé est un peu plus haut.
      </p>
      <p>
        Le taux proposé, 21,5 %, réunit 21,2 % de cotisations et 0,3 % de formation. Selon ta situation, tu peux ajouter la
        taxe pour la chambre de métiers (0,48 %, plus en Alsace et en Moselle) et 1,7 % si tu as choisi le versement
        libératoire de l&apos;impôt.
      </p>

      <h2>Qu&apos;est-ce qui change au 1er janvier 2027 ?</h2>
      <p>
        Pour la micro-entreprise artisanale, les chiffres utilisés ici restent les mêmes : <strong>21,2 %</strong> de
        cotisations, <strong>83 600 €</strong> de plafond annuel pour les prestations et <strong>37 500 €</strong> pour la
        franchise de TVA. Au réel ou en société, demande une estimation 2027 à ton comptable ou à l&apos;Urssaf.
      </p>
    </OutilPage>
  )
}
