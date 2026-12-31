"use client";
import { CourseVisual, COURSE_DETAILS, domaineDe, titreComplet } from "@/components/course-visual";
import { useMe } from "@/components/me-client";
import type { FormationPublique } from "@/lib/formations-server";

const fmt = (n: number) => n.toLocaleString("fr-FR");

// Carte formation de la charte : visuel, catégorie, prix barré/promo,
// modules/leçons réels. CTA selon session : connecté → choisir,
// propriétaire → son espace, visiteur → inscription (détail toujours
// accessible).
export function CourseCard({ f }: { f: FormationPublique }) {
  const moi = useMe();
  const d = COURSE_DETAILS[f.slug];
  const remise = f.prixNormal && f.prixNormal > f.prixPromo
    ? Math.round((1 - f.prixPromo / f.prixNormal) * 100) : 0;
  const inscrit = !!moi?.formations?.some((x) => x.slug === f.slug);
  const titre = titreComplet(f.slug, f.titre);
  return (
    <article className="card course">
      <a className="cover" href={`/formations/${f.slug}`}
        aria-label={`Voir le détail de ${titre}`}>
        <CourseVisual slug={f.slug} titre={titre} />
        {d && <span className="cover-tag">{d.tag}</span>}
        {remise > 0 && <span className="cover-off">-{remise}%</span>}
      </a>
      <div className="body">
        <p className="course-domain">{domaineDe(f.slug)}</p>
        <h3 className="catalogue-course-title"><a href={`/formations/${f.slug}`}>{titre}</a></h3>
        <p>{f.description || d?.desc || "Formation pratique de HICFND ACADEMIA, avec sa salle dédiée, sa discussion directe et l'assistant IA."}</p>
        <p className="course-meta">
          {f.modules} module{f.modules > 1 ? "s" : ""} · {f.lecons} leçon{f.lecons > 1 ? "s" : ""} publiée{f.lecons > 1 ? "s" : ""}
        </p>
        <div className="price-row">
          <div>
            {f.prixNormal && f.prixNormal > f.prixPromo && (
              <span className="price-old">{fmt(f.prixNormal)} FCFA</span>
            )}
            <span className="price-now">{fmt(f.prixPromo)} <small>FCFA</small></span>
          </div>
          {remise > 0 && <span className="price-off">-{remise} %</span>}
        </div>
        <div className="course-ctas">
          <a className="btn btn-white btn-sm" href={`/formations/${f.slug}`}>Détail</a>
          {inscrit ? (
            <a className="btn btn-navy btn-sm" href={`/salles/${f.slug}`}>
              {moi?.estAdmin ? "Entrer dans la salle · gérer" : "Entrer dans ma salle"}
            </a>
          ) : moi?.estAdmin ? (
            <a className="btn btn-navy btn-sm" href="/mon-espace">Ouvrir mon espace</a>
          ) : moi?.connecte ? (
            <a className="btn btn-navy btn-sm" href={`/choisir?formation=${f.slug}`}>
              Rejoindre cette formation
            </a>
          ) : (
            <a className="btn btn-navy btn-sm" href="/inscription">S&apos;inscrire</a>
          )}
        </div>
      </div>
    </article>
  );
}
