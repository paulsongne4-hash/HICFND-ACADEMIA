import { SimplePage } from "@/components/ui";
export default function Page() {
  return (<SimplePage title="Rejoindre l'académie" lead="Créez votre compte membre, puis choisissez vos formations, le Pack essentiel ou le Pack intégral VIP.">
    <div className="panel">
      <label>Nom complet</label><input placeholder="Votre nom" />
      <label>Adresse e-mail</label><input type="email" placeholder="vous@exemple.com" />
      <label>Téléphone</label><input placeholder="+228 ..." />
      <label>Mot de passe</label><input type="password" placeholder="••••••••" />
      <label>Photo de profil (optionnel)</label><input type="file" accept="image/*" />
      <button className="btn btn-navy">S'inscrire à l'académie</button>
      <p className="note">Vous avez un code d'accès ? <a href="/connexion"><b>Connectez-vous avec votre code</b></a>. Déjà membre ? <a href="/connexion"><b>Se connecter</b></a>.</p>
    </div></SimplePage>);
}
