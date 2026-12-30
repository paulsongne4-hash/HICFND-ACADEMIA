import { FORMATIONS } from "@/lib/config";
import { Shell } from "@/components/ui";
const fmt = (n: number) => n.toLocaleString("fr-FR");
export default function Page() {
  return (<Shell><main className="page" style={{ maxWidth: 1100 }}>
    <p className="kicker" style={{ textAlign: "left" }}>CATALOGUE</p>
    <h1>Nos formations</h1>
    <p className="note">Inscrivez-vous d'abord, puis choisissez vos formations ou un pack. Chaque formation achetée ouvre uniquement sa salle.</p>
    <div className="grid" style={{ marginTop: 30 }}>
      {FORMATIONS.map((f) => (
        <article className="card" key={f.slug}><div className="ic">📘</div><h3>{f.titre}</h3>
          <p>Salle dédiée, cours publiés par l'académie, discussion directe et assistant IA.</p>
          <p className="price">{f.prixNormal ? <s>{fmt(f.prixNormal)} FCFA</s> : null}{fmt(f.prixPromo)} FCFA</p>
          <a href="/inscription"><b>Rejoindre →</b></a></article>
      ))}
    </div></main></Shell>);
}
