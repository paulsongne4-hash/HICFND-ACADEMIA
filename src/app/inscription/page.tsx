import { redirect } from "next/navigation";
import { Shell, PageHero } from "@/components/ui";
import { sessionServeur } from "@/lib/session-server";
import { AuthPanel } from "@/components/auth-panel";

export const dynamic = "force-dynamic";

export default async function Page() {
  // Déjà connecté : jamais de retour inscription/connexion.
  if ((await sessionServeur()).connecte) redirect("/mon-espace");
  return (
    <Shell>
      <PageHero kicker="INSCRIPTION" title="Rejoindre l'académie"
        lead="Inscrivez-vous avec toutes vos informations, vérifiez votre e-mail avec le code reçu, puis choisissez vos formations, le Pack essentiel ou le Pack intégral VIP. L'administration vous a déjà inscrit ? Utilisez votre code d'accès." />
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
