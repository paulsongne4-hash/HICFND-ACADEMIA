import { SimplePage } from "@/components/ui";
export default function Page() {
  return (<SimplePage title="Chat des membres" lead="Chaque membre actif accède au chat complet de l'académie, et à la discussion de chacune de ses salles.">
    <div className="panel"><p className="note">Connectez-vous pour rejoindre la discussion avec l'administration et les membres.</p>
      <a className="btn btn-navy" href="/connexion">Se connecter</a></div></SimplePage>);
}
