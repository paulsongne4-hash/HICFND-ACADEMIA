"use client";
import { useState } from "react";
import { CourseVisual, COURSE_DETAILS, domaineDe, titreComplet } from "@/components/course-visual";
import { Icon } from "@/components/ui";
import { useMe } from "@/components/me-client";
import type { FormationPublique, ModulePublic } from "@/lib/formations-server";

const fmt = (n: number) => n.toLocaleString("fr-FR");

// Détail formation (charte) : visuel, prix barré/promo, onglets
// À propos / Contenu / Accès, programme réel ou honnête, acheter →
// choisir. Aucun avis, note ou chiffre inventé.
export function CourseDetailClient({
  formation: f, programme, related,
}: {
  formation: FormationPublique;
  programme: ModulePublic[];
  related: FormationPublique[];
}) {
  const moi = useMe();
  const [tab, setTab] = useState<"apropos" | "contenu" | "acces">("contenu");
  const d = COURSE_DETAILS[f.slug];
  const inscrit = !!moi?.formations?.some((x) => x.slug === f.slug);
  const titre = titreComplet(f.slug, f.titre);
  const includes: [string, string][] = [
    ["book", `${f.modules} module${f.modules > 1 ? "s" : ""} · ${f.lecons} leçon${f.lecons > 1 ? "s" : ""} publiée${f.lecons > 1 ? "s" : ""}`],
    ["video", "Sessions en direct de la formation"],
    ["chat", "Discussion directe de la salle et chat de l'académie"],
    ["award", "Certificat vérifiable à la fin du parcours"],
    ["users", "Accompagnement de l'équipe pédagogique"],
    ["laptop", "Accès sur téléphone, tablette et ordinateur"],
  ];
  return (
    <main className="detail-page">
      <div className="wrap">
        <a className="detail-back" href="/formations">← Toutes les formations</a>
        <div className="detail-grid">
          <article className="card detail-card">
            <div className="detail-cover">
              <CourseVisual slug={f.slug} titre={titre} />
            </div>
            <div className="detail-body">
              <p className="course-domain">{domaineDe(f.slug)}</p>
              <h1>{titre}</h1>
              {d && <p className="detail-tagline">{d.tag}</p>}
              <div className="detail-tabs" role="tablist" aria-label="Détail de la formation">
                {([
                  ["apropos", "À propos"],
                  ["contenu", "Contenu"],
                  ["acces", "Accès et accompagnement"],
                ] as const).map(([id, label]) => (
                  <button key={id} type="button" role="tab" aria-selected={tab === id}
                    className={"tab-btn" + (tab === id ? " on" : "")}
                    onClick={() => setTab(id)}>{label}</button>
                ))}
              </div>
              {tab === "apropos" && (
                <div className="detail-tab-body">
                  <p>{f.description || d?.desc || "Formation pratique de HICFND ACADEMIA, avec sa salle dédiée, sa discussion directe et l'assistant IA."}</p>
                  {d && (
                    <ul className="course-points">
                      {d.points.map((p) => <li key={p}>{p}</li>)}
                    </ul>
                  )}
                  <p className="detail-note">
                    Une formation achetée ouvre uniquement sa propre salle, avec
                    ses modules, ses leçons, ses sessions en direct et sa
                    discussion directe.
                  </p>
                </div>
              )}
              {tab === "contenu" && (
                <div className="detail-tab-body">
                  <h2>Contenu de la formation</h2>
                  {programme.length ? (
                    <ol className="programme">
                      {programme.map((m, i) => (
                        <li key={`${m.titre}-${i}`}>
                          <span><span className="programme-num">Module {i + 1}</span> {m.titre}</span>
                          <span className="programme-lecons">
                            {m.lecons} leçon{m.lecons > 1 ? "s" : ""}
                          </span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="detail-note">
                      Programme en préparation : les modules publiés par
                      l&apos;équipe de l&apos;académie apparaîtront ici, puis
                      dans la salle de cours.
                    </p>
                  )}
                </div>
              )}
              {tab === "acces" && (
                <div className="detail-tab-body">
                  <h2>Ce que comprend cette formation</h2>
                  <ul className="includes">
                    {includes.map(([ic, label]) => (
                      <li key={label}><Icon name={ic} size={19} /> {label}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </article>

          <aside className="card detail-buy">
            <p className="detail-price-kicker">Prix promotionnel</p>
            <div className="price-row">
              <div>
                {f.prixNormal && f.prixNormal > f.prixPromo && (
                  <span className="price-old">{fmt(f.prixNormal)} FCFA</span>
                )}
                <span className="price-now big">{fmt(f.prixPromo)} <small>FCFA</small></span>
              </div>
            </div>
            {f.prixNormal && f.prixNormal > f.prixPromo && (
              <p className="detail-save">
                Économisez {fmt(f.prixNormal - f.prixPromo)} FCFA par rapport au prix normal
              </p>
            )}
            <ul className="includes">
              {includes.map(([ic, label]) => (
                <li key={label}><Icon name={ic} size={18} /> {label}</li>
              ))}
            </ul>
            {inscrit ? (
              <>
                <p className="detail-access-ok">
                  {moi?.estAdmin ? "Salle accessible — vous pouvez la gérer" : "Vous avez accès à cette salle"}
                </p>
                <a className="btn btn-navy detail-cta" href={`/salles/${f.slug}`}>
                  {moi?.estAdmin ? "Entrer dans la salle · gérer" : "Entrer dans ma salle"}
                </a>
              </>
            ) : moi?.estAdmin ? (
              <>
                <a className="btn btn-navy detail-cta" href="/mon-espace">Ouvrir mon espace</a>
                <p className="detail-fine">
                  Vous êtes déjà connecté : aucun nouvel achat ni inscription
                  n&apos;est nécessaire.
                </p>
              </>
            ) : (
              <>
                {moi?.connecte ? (
                  <a className="btn btn-navy detail-cta" href={`/choisir?formation=${f.slug}`}>
                    Acheter cette formation
                  </a>
                ) : (
                  <a className="btn btn-navy detail-cta" href="/inscription">
                    S&apos;inscrire pour acheter
                  </a>
                )}
                <p className="detail-fine">
                  {moi?.connecte
                    ? "Paiement sécurisé SasPay (mobile money et carte bancaire) : votre salle s'ouvre après confirmation du paiement."
                    : "Inscription d'abord, puis choix de vos formations dans votre espace."}
                </p>
              </>
            )}
            <div className="detail-packs">
              <a className="detail-pack" href={moi?.estAdmin ? "/gestion" : "/choisir"}>
                <b>Pack essentiel — 60 000 FCFA</b>
                <span>Les formations principales de l&apos;académie, salles essentielles et chat universel</span>
              </a>
              <a className="detail-pack vip" href={moi?.estAdmin ? "/gestion" : "/choisir"}>
                <b>♛ Pack intégral — membre VIP certifié · 150 000 FCFA</b>
                <span>Toutes les formations actuelles et à venir, gratuitement</span>
              </a>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="detail-related">
            <h2>Dans le même domaine</h2>
            <div className="grid courses-grid">
              {related.map((r) => (
                <article key={r.slug} className="card course">
                  <a className="cover" href={`/formations/${r.slug}`}
                    aria-label={`Voir le détail de ${titreComplet(r.slug, r.titre)}`}>
                    <CourseVisual slug={r.slug} titre={titreComplet(r.slug, r.titre)} />
                  </a>
                  <div className="body">
                    <h3 className="catalogue-course-title"><a href={`/formations/${r.slug}`}>{titreComplet(r.slug, r.titre)}</a></h3>
                    <div className="price-row">
                      <div>
                        {r.prixNormal && r.prixNormal > r.prixPromo && (
                          <span className="price-old">{fmt(r.prixNormal)} FCFA</span>
                        )}
                        <span className="price-now">{fmt(r.prixPromo)} <small>FCFA</small></span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
