import { Shell, PageHero } from "@/components/ui";
import { AuthPanel } from "@/components/auth-panel";

export default function Page() {
  return (
    <Shell>
      <PageHero kicker="INSCRIPTION" title="Rejoindre l'académie"
        lead="Inscrivez-vous d'abord avec le code envoyé par e-mail ou avec Google, puis choisissez vos formations, le Pack essentiel ou le Pack intégral VIP." />
      <main className="page wide">
        <div className="auth-layout">
          <AuthPanel mode="inscription" />
          <aside className="auth-side">
            <h2>Votre parcours commence ici</h2>
            <ul>
              <li>Créez votre compte membre en quelques minutes</li>
              <li>Choisissez vos formations, le Pack essentiel 60 000 FCFA ou le Pack intégral 150 000 FCFA</li>
              <li>Payez par mobile money ou carte bancaire, en sécurité</li>
              <li>Vos salles s&apos;ouvrent automatiquement après confirmation</li>
              <li>Chat complet des membres et assistant IA inclus</li>
              <li>Certificat vérifiable par son numéro unique</li>
            </ul>
          </aside>
        </div>
      </main>
    </Shell>
  );
}
