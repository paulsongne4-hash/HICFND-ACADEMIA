"use client";
import { useMemo, useState } from "react";
import { FORMATIONS } from "@/lib/config";
import { SimplePage } from "@/components/ui";
import { COURSE_DETAILS } from "@/components/course-visual";

const fmt = (n: number) => n.toLocaleString("fr-FR");

export default function Page() {
  const [sel, setSel] = useState<string[]>([]);
  const [pack, setPack] = useState<"" | "essentiel" | "integral">("");
  const [msg, setMsg] = useState("");

  const total = useMemo(() => {
    if (pack === "essentiel") return 60000;
    if (pack === "integral") return 150000;
    return FORMATIONS.filter((f) => sel.includes(f.slug))
      .reduce((s, f) => s + f.prixPromo, 0);
  }, [sel, pack]);

  function toggle(slug: string) {
    setPack("");
    setSel((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug]));
  }

  return (
    <SimplePage kicker="VOTRE PARCOURS" title="Choisir mes formations"
      lead="Sélectionnez vos formations à la carte, ou un pack. Le total se calcule automatiquement. Paiement sécurisé SasPay (mobile money et carte bancaire).">
      <div className="panel">
        <h2>Nos formules</h2>
        <label className={"choice" + (pack === "essentiel" ? " sel" : "")}>
          <input type="radio" name="pack" checked={pack === "essentiel"}
            onChange={() => { setPack("essentiel"); setSel([]); }} />
          <span className="grow"><b>Pack essentiel</b>
            <small>Formations principales, salles essentielles, chat communautaire</small></span>
          <span className="amt">60 000 FCFA</span>
        </label>
        <label className={"choice" + (pack === "integral" ? " sel" : "")}>
          <input type="radio" name="pack" checked={pack === "integral"}
            onChange={() => { setPack("integral"); setSel([]); }} />
          <span className="grow"><b>Pack intégral — membre VIP certifié</b>
            <small>Toutes les formations actuelles et futures gratuites, toutes les salles</small></span>
          <span className="amt">150 000 FCFA</span>
        </label>

        <h2 style={{ marginTop: 34 }}>Ou composez votre parcours à la carte</h2>
        {FORMATIONS.map((f) => (
          <label key={f.slug} className={"choice" + (sel.includes(f.slug) ? " sel" : "")}>
            <input type="checkbox" checked={sel.includes(f.slug)} onChange={() => toggle(f.slug)} />
            <span className="grow"><b>{f.titre}</b>
              <small>{COURSE_DETAILS[f.slug]?.desc ?? "Salle dédiée, discussion directe, assistant IA"}</small></span>
            <span className="amt">{f.prixNormal ? <s className="amt-old">{fmt(f.prixNormal)}</s> : null} {fmt(f.prixPromo)} FCFA</span>
          </label>
        ))}

        <div className="total-bar">
          <div>
            <div style={{ fontSize: 13, letterSpacing: ".12em", color: "#c3cdea" }}>TOTAL À PAYER</div>
            <div className="sum">{fmt(total)} FCFA</div>
          </div>
          <button className="btn btn-gold" disabled={total === 0}
            onClick={() => setMsg("Connectez-vous à votre compte membre pour payer par mobile money ou carte et ouvrir vos salles. L'accès s'ouvre après confirmation du paiement par l'agrégateur.")}>
            Payer et ouvrir mes salles
          </button>
        </div>
        {msg && <p className="auth-msg" role="status">{msg}{" "}
          <a href="/connexion"><b>Se connecter</b></a> · <a href="/inscription"><b>S&apos;inscrire</b></a></p>}
        <p className="note">Chaque formation achetée ouvre uniquement sa salle.
          Tous les membres actifs accèdent au chat complet de l&apos;académie.</p>
      </div>
    </SimplePage>
  );
}
