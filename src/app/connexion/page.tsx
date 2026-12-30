import { SimplePage } from "@/components/ui";
export default function Page() {
  return (<SimplePage title="Se connecter" lead="Retrouvez vos formations, vos salles et la communauté HICFND ACADEMIA.">
    <div className="panel">
      <label>Adresse e-mail ou code d'accès</label><input placeholder="vous@exemple.com ou votre code" />
      <label>Mot de passe</label><input type="password" placeholder="••••••••" />
      <button className="btn btn-navy">Se connecter</button>
      <p className="note">Pas encore membre ? <a href="/inscription"><b>Rejoindre l'académie</b></a>.</p>
    </div></SimplePage>);
}
