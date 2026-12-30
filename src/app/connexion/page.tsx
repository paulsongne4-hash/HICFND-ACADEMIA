import { SimplePage } from "@/components/ui";
import { AuthPanel } from "@/components/auth-panel";
export default function Page() {
  return (
    <SimplePage title="Se connecter" lead="Retrouvez vos formations, vos salles et la communauté HICFND ACADEMIA avec le code envoyé par e-mail ou avec Google.">
      <AuthPanel mode="connexion" />
      <p className="note">Pas encore membre ? <a href="/inscription"><b>Rejoindre l&apos;académie</b></a>.</p>
    </SimplePage>
  );
}
