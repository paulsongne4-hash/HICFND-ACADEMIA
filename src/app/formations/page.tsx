import { FORMATIONS } from "@/lib/config";
import { Shell, PageHero, Icon } from "@/components/ui";

const COVER_ICONS: Record<string, string> = {
  "marketing-digital": "megaphone", "maitrise-ia": "cpu", "videos-ia": "video",
  "affiches-ia": "image", "pinduoduo": "box", "1688": "box",
  "facebook-instagram": "share", "tiktok": "video",
  "vente-formations": "grad", "capcut": "video",
};
const fmt = (n: number) => n.toLocaleString("fr-FR");

export default function Page() {
  return (
    <Shell>
      <PageHero kicker="PAGE FORMATIONS" title="Nos formations"
        lead="Découvrez toutes nos formations et développez les compétences qui feront la différence. Inscrivez-vous d'abord, puis choisissez vos formations ou un pack : chaque formation achetée ouvre uniquement sa salle." />
      <main className="page wide">
        <div className="grid">
          {FORMATIONS.map((f) => (
            <article className="card course" key={f.slug}>
              <div className="cover">
                <span className="play"><Icon name={COVER_ICONS[f.slug] ?? "book"} size={26} /></span>
              </div>
              <div className="body">
                <h3>{f.titre}</h3>
                <p>Salle dédiée, cours publiés par l&apos;académie, discussion directe
                  avec l&apos;administration, assistant IA et certificat vérifiable.</p>
                <p className="price">
                  {f.prixNormal ? <s>{fmt(f.prixNormal)} FCFA</s> : null}
                  {fmt(f.prixPromo)} <span className="per">FCFA</span>
                </p>
                <a className="more" href="/inscription">Rejoindre l&apos;académie →</a>
              </div>
            </article>
          ))}
        </div>
        <section className="panel" style={{ textAlign: "center" }}>
          <h2>Vous hésitez entre les formules ?</h2>
          <p className="note">Pack essentiel 60 000 FCFA, Pack intégral 150 000 FCFA
            avec membre VIP certifié et formations futures gratuites, ou parcours
            personnalisé à la carte.</p>
          <p><a className="btn btn-navy" href="/#formules" style={{ width: "auto" }}>Voir nos formules</a></p>
        </section>
      </main>
    </Shell>
  );
}
