import { SimplePage } from "@/components/ui";

export const metadata = {
  title: "Conditions d'utilisation — HICFND ACADEMIA",
  description:
    "Conditions d'utilisation de HICFND ACADEMIA (Haute Institut de Commerce, de Formation Numérique et Digital).",
};

export default function Page() {
  return (
    <SimplePage
      kicker="RÈGLES DE L'ACADÉMIE"
      title="Conditions d'utilisation"
      lead="HICFND : Haute Institut de Commerce, de Formation Numérique et Digital. Les règles simples de la plateforme, en français clair."
    >
      <section className="panel">
        <h2>Le service</h2>
        <p>
          HICFND ACADEMIA propose des formations en ligne (marketing digital,
          intelligence artificielle, vidéos et affiches IA, e-commerce et
          import depuis la Chine, réseaux sociaux, vente de formations,
          CapCut et nouvelles formations ajoutées au fur et à mesure que
          l&apos;académie évolue). Chaque formation achetée ouvre sa propre
          salle dans votre espace membre.
        </p>
        <h2>Compte</h2>
        <ul>
          <li>Fournissez des informations exactes lors de l&apos;inscription.</li>
          <li>Votre compte et votre code d&apos;accès sont personnels : ne les
            partagez pas.</li>
          <li>L&apos;administration peut suspendre un compte en cas
            d&apos;abus, de fraude ou de partage d&apos;accès.</li>
        </ul>
        <h2>Paiement et accès</h2>
        <ul>
          <li>Les prix sont affichés en FCFA sur le catalogue et les formules.</li>
          <li>Le paiement se fait via SasPay (mobile money et carte bancaire).
            Aucune donnée bancaire n&apos;est stockée par l&apos;académie.</li>
          <li>Les salles s&apos;ouvrent uniquement après confirmation du
            paiement par SasPay côté serveur.</li>
          <li>Le Pack intégral VIP donne accès à toutes les formations
            actuelles et futures de la plateforme.</li>
          <li>Une personne inscrite directement par l&apos;administration
            accède uniquement à la sélection incluse ; les autres formations
            restent à acheter.</li>
        </ul>
        <h2>Contenus et comportement</h2>
        <ul>
          <li>Les cours et ressources sont réservés aux membres inscrits à la
            formation concernée : ne les redistribuez pas.</li>
          <li>Dans le chat et les salles : respect mutuel, pas de spam, pas de
            contenu illégal ou trompeur. L&apos;administration peut modérer,
            signaler et bannir.</li>
          <li>L&apos;assistant IA répond à partir des informations publiées de
            l&apos;académie ; en cas de doute, la réponse de
            l&apos;administration fait foi.</li>
        </ul>
        <h2>Certificats</h2>
        <p>
          Le certificat est délivré après les leçons et la réussite de
          l&apos;examen de fin de formation. Il porte un numéro unique
          vérifiable publiquement. Un certificat obtenu par fraude peut être
          révoqué.
        </p>
        <h2>Évolution du service</h2>
        <p>
          L&apos;académie peut ajouter de nouvelles formations, modifier les
          contenus et améliorer la plateforme. Les accès déjà achetés sont
          préservés.
        </p>
        <h2>Données personnelles</h2>
        <p>
          Le traitement de vos données est décrit dans notre{" "}
          <a href="/confidentialite"><b>Politique de confidentialité</b></a>.
        </p>
        <h2>Contact</h2>
        <p>
          Pour toute question, utilisez la section{" "}
          <a href="/#contact"><b>Contact</b></a> de ce site ou la discussion
          de votre salle si vous êtes membre.
        </p>
      </section>
    </SimplePage>
  );
}
