import { FORMATIONS } from "@/lib/config";
import { SimplePage } from "@/components/ui";
const fmt = (n: number) => n.toLocaleString("fr-FR");
export default function Page() {
  return (<SimplePage title="Choisir mes formations" lead="Sélectionnez vos formations à la carte, ou un pack. Le paiement se fait par mobile money ou carte.">
    <div className="panel">
      {FORMATIONS.map((f) => (
        <label key={f.slug} style={{ display: "flex", gap: 12, alignItems: "center", fontWeight: "normal" }}>
          <input type="checkbox" style={{ width: "auto" }} /> {f.titre} — <b>{fmt(f.prixPromo)} FCFA</b>
        </label>
      ))}
      <button className="btn btn-gold">Payer et ouvrir mes salles</button>
      <p className="note">Pack essentiel 60 000 FCFA • Pack intégral 150 000 FCFA, membre VIP certifié, formations futures gratuites.</p>
    </div></SimplePage>);
}
