import { SimplePage } from "@/components/ui";
export default function Page() {
  return (<SimplePage title="Espace membre" lead="Cette page est réservée aux membres connectés de HICFND ACADEMIA.">
    <div className="panel"><a className="btn btn-navy" href="/connexion">Se connecter</a></div></SimplePage>);
}
