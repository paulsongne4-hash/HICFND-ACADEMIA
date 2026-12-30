import { SimplePage } from "@/components/ui";

export default function Page() {
  return (
    <SimplePage kicker="ESPACE MEMBRE" title="Espace membre"
      lead="Cette page est réservée aux membres connectés de HICFND ACADEMIA.">
      <div className="panel" style={{ textAlign: "center" }}>
        <p className="note">Connectez-vous avec le code envoyé par e-mail ou avec Google
          pour retrouver vos formations et vos salles.</p>
        <p><a className="btn btn-navy" href="/connexion" style={{ width: "auto" }}>Se connecter</a></p>
      </div>
    </SimplePage>
  );
}
