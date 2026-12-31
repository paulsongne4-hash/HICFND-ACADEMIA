import { CourseVisual, COURSE_DETAILS } from "@/components/course-visual";

type Formation = { slug: string; titre: string; prixNormal: number | null; prixPromo: number };
const fmt = (n: number) => n.toLocaleString("fr-FR");

export function CourseCard({ f }: { f: Formation }) {
  const d = COURSE_DETAILS[f.slug];
  const remise = f.prixNormal ? Math.round((1 - f.prixPromo / f.prixNormal) * 100) : 0;
  return (
    <article className="card course">
      <div className="cover">
        <CourseVisual slug={f.slug} titre={f.titre} />
        {d && <span className="cover-tag">{d.tag}</span>}
        {remise > 0 && <span className="cover-off">-{remise}%</span>}
      </div>
      <div className="body">
        <h3>{f.titre}</h3>
        <p>{d?.desc ?? "Formation pratique de HICFND ACADEMIA, avec sa salle dédiée, sa discussion directe et l'assistant IA."}</p>
        {d && (
          <ul className="course-points">
            {d.points.map((p) => <li key={p}>{p}</li>)}
          </ul>
        )}
        <div className="price-row">
          <div>
            {f.prixNormal && (
              <span className="price-old">{fmt(f.prixNormal)} FCFA</span>
            )}
            <span className="price-now">{fmt(f.prixPromo)} <small>FCFA</small></span>
          </div>
          <span className="price-note">Salle dédiée incluse</span>
        </div>
        <a className="btn btn-navy course-cta" href={`/choisir?formation=${f.slug}`}>
          Rejoindre cette formation
        </a>
      </div>
    </article>
  );
}
