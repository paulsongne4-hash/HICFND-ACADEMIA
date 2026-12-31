import { SimplePage } from "@/components/ui";

export const metadata = {
  title: "Politique de confidentialité — HICFND ACADEMIA",
  description:
    "Politique de confidentialité de HICFND ACADEMIA (Haute Institut de Commerce, de Formation Numérique et Digital).",
};

export default function Page() {
  return (
    <SimplePage
      kicker="VIE PRIVÉE"
      title="Politique de confidentialité"
      lead="HICFND : Haute Institut de Commerce, de Formation Numérique et Digital. Voici, en français clair, quelles données nous collectons, pourquoi, et vos droits."
    >
      <section className="panel">
        <h2>Qui sommes-nous ?</h2>
        <p>
          HICFND ACADEMIA est une plateforme de formation en ligne basée à
          Lomé, au Togo. Cette politique s&apos;applique au site et à
          l&apos;espace membre de l&apos;académie.
        </p>
        <h2>Données que nous collectons</h2>
        <ul>
          <li><b>Compte :</b> nom complet, adresse e-mail, numéro WhatsApp,
            pays et ville, mot de passe (stocké de façon chiffrée par notre
            prestataire d&apos;authentification, jamais en clair).</li>
          <li><b>Photo de profil :</b> uniquement si vous choisissez d&apos;en
            ajouter une, elle est facultative.</li>
          <li><b>Connexion avec Google :</b> si vous utilisez « Continuer avec
            Google », Google nous transmet votre nom, votre adresse e-mail et
            votre photo de profil Google, uniquement pour créer ou retrouver
            votre compte. Nous n&apos;accédons à aucun autre contenu de votre
            compte Google (ni e-mails, ni fichiers, ni contacts).</li>
          <li><b>Formations et salles :</b> formations achetées ou incluses,
            progression, messages publiés dans le chat des membres et les
            discussions de vos salles.</li>
          <li><b>Paiements :</b> les paiements sont traités par SasPay
            (mobile money et carte bancaire). <b>Aucune donnée bancaire
            n&apos;est stockée par l&apos;académie</b> : nous conservons
            uniquement la référence, le montant et le statut de la commande.</li>
          <li><b>Certificats :</b> nom, formation et numéro de suivi unique,
            vérifiables publiquement par ce numéro pour lutter contre la
            fraude.</li>
        </ul>
        <h2>Pourquoi ces données ?</h2>
        <p>
          Uniquement pour faire fonctionner l&apos;académie : créer votre
          compte, ouvrir vos salles après paiement confirmé, vous permettre
          de discuter avec l&apos;administration et les membres, délivrer et
          vérifier vos certificats, et assurer la sécurité (codes
          d&apos;accès, journal d&apos;administration).
        </p>
        <h2>Ce que nous ne faisons jamais</h2>
        <ul>
          <li>Nous ne vendons pas vos données.</li>
          <li>Nous ne les partageons pas à des fins publicitaires.</li>
          <li>Nous ne collectons pas de données bancaires.</li>
        </ul>
        <h2>Prestataires techniques</h2>
        <p>
          L&apos;hébergement du site, la base de données et
          l&apos;authentification sont assurés par des prestataires techniques
          (hébergement web, Supabase pour la base de données et la connexion,
          Google pour la connexion « Continuer avec Google », SasPay pour les
          paiements). Chacun ne reçoit que les données nécessaires à son rôle.
        </p>
        <h2>Vos droits</h2>
        <p>
          Vous pouvez demander l&apos;accès à vos données, leur correction ou
          leur suppression en contactant l&apos;administration depuis la
          discussion de votre salle, le chat des membres, ou via la section
          Contact de ce site. Nous répondons dans un délai raisonnable.
          La suppression du compte entraîne la fermeture de l&apos;accès aux
          salles ; les certificats déjà émis peuvent être révoqués sur demande.
        </p>
        <h2>Conservation</h2>
        <p>
          Vos données sont conservées tant que votre compte est actif, puis
          supprimées ou anonymisées sur demande, sauf obligations légales ou
          registres de certificats nécessaires à la vérification
          d&apos;authenticité.
        </p>
        <h2>Contact</h2>
        <p>
          Pour toute question sur cette politique, utilisez la section{" "}
          <a href="/#contact"><b>Contact</b></a> de ce site ou la discussion
          de votre salle si vous êtes membre.
        </p>
      </section>
    </SimplePage>
  );
}
