import { formationsPubliees } from "@/lib/formations-server";
import { Shell, PageHero } from "@/components/ui";
import { CourseCard } from "@/components/course-card";

// Catalogue évolutif : rendu dynamique pour que les formations
// ajoutées par l'administration apparaissent sans redéploiement.
export const dynamic = "force-dynamic";

export default async function Page() {
  const formations = await formationsPubliees();
  return (
    <Shell>
      <PageHero kicker="PAGE FORMATIONS" title="Nos formations"
        lead="Découvrez toutes nos formations et développez les compétences qui feront la différence. Inscrivez-vous d'abord, puis choisissez vos formations ou un pack : chaque formation achetée ouvre uniquement sa salle, avec ses cours, sa discussion directe et l'assistant IA." />
      <main className="page wide">
        <div className="grid courses-grid">
          {formations.map((f) => <CourseCard key={f.slug} f={f} />)}
        </div>
        <section className="panel" style={{ textAlign: "center" }}>
          <h2>Vous hésitez entre les formules ?</h2>
          <p className="note">Pack essentiel 60 000 FCFA, Pack intégral 150 000 FCFA
            avec membre VIP certifié et formations futures gratuites, ou parcours
            personnalisé à la carte.</p>
          <p><a className="btn btn-navy" href="/#programmes" style={{ width: "auto" }}>Voir nos formules</a></p>
        </section>
      </main>
    </Shell>
  );
}
