import { formationsPubliees } from "@/lib/formations-server";
import { Shell } from "@/components/ui";
import { CatalogueClient } from "@/components/catalogue-client";

// Catalogue évolutif : rendu dynamique pour que les formations
// ajoutées par l'administration apparaissent sans redéploiement.
export const dynamic = "force-dynamic";

export default async function Page() {
  const formations = await formationsPubliees();
  return (
    <Shell>
      <main className="catalogue-page">
        <div className="wrap">
          <p className="kicker left">CATALOGUE HICFND ACADEMIA</p>
          <h1 className="catalogue-title">Nos formations</h1>
          <p className="lead">
            Découvrez toutes nos formations et développez les compétences qui
            feront la différence. Chaque formation possède sa propre salle de cours.
          </p>
          <CatalogueClient formations={formations} />
          <section className="panel" style={{ textAlign: "center" }}>
            <h2>Vous hésitez entre les formules ?</h2>
            <p className="note">Pack essentiel 60 000 FCFA, Pack intégral 150 000 FCFA
              avec membre VIP certifié et formations futures gratuites, ou parcours
              personnalisé à la carte.</p>
            <p><a className="btn btn-navy" href="/#programmes" style={{ width: "auto" }}>Voir nos formules</a></p>
          </section>
        </div>
      </main>
    </Shell>
  );
}
