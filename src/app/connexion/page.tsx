import { Shell, PageHero } from "@/components/ui";
import { AuthPanel } from "@/components/auth-panel";

export default function Page() {
  return (
    <Shell>
      <PageHero kicker="CONNEXION" title="Se connecter"
        lead="Retrouvez vos formations, vos salles et la communauté HICFND ACADEMIA avec le code envoyé par e-mail ou avec Google." />
      <main className="page wide">
        <div className="auth-layout">
          <div>
            <AuthPanel mode="connexion" />
            <p className="note">Pas encore membre ? <a href="/inscription"><b>Rejoindre l&apos;académie</b></a>.</p>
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
