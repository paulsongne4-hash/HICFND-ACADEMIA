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
      <PageHero kicker="CONNEXION" title="Se connecter"
        lead="Retrouvez vos formations, vos salles et la communauté HICFND ACADEMIA avec votre e-mail et votre mot de passe, ou avec le code d'accès envoyé par l'administration." />
      <main className="page wide">
        <div className="auth-layout">
          <div>
            <AuthPanel mode="connexion" />
          </div>
          <aside className="auth-side">
            <h2>Bon retour parmi nous</h2>
            <ul>
              <li>Retrouvez uniquement les salles de vos formations</li>
              <li>Discutez directement avec l&apos;administration dans chaque salle</li>
              <li>Suivez votre progression et vos cours en direct</li>
              <li>Posez vos questions à l&apos;assistant IA, même en notre absence</li>
              <li>Obtenez votre certificat après l&apos;examen de fin de formation</li>
            </ul>
          </aside>
        </div>
      </main>
    </Shell>
  );
}
