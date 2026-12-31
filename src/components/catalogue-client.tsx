"use client";
import { useMemo, useState } from "react";
import { CourseCard } from "@/components/course-card";
import { domaineDe, COURSE_DETAILS, titreComplet } from "@/components/course-visual";
import { useMe } from "@/components/me-client";
import type { FormationPublique } from "@/lib/formations-server";

// Catalogue de la charte : catégories latérales avec comptes, recherche,
// tri, cartes. Aucun chiffre inventé : comptes = formations réelles.
export function CatalogueClient({ formations }: { formations: FormationPublique[] }) {
  const moi = useMe();
  const [query, setQuery] = useState("");
  const [domaine, setDomaine] = useState("");
  const [tri, setTri] = useState("pertinence");
  const domaines = useMemo(
    () => [...new Set(formations.map((f) => domaineDe(f.slug)))],
    [formations],
  );
  const filtrees = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = formations.filter((f) =>
      (!domaine || domaineDe(f.slug) === domaine) &&
      (!q || `${titreComplet(f.slug, f.titre)} ${f.titre} ${domaineDe(f.slug)} ${f.description ?? ""} ${COURSE_DETAILS[f.slug]?.desc ?? ""}`
        .toLowerCase().includes(q)));
    if (tri === "prix-asc") return [...rows].sort((a, b) => a.prixPromo - b.prixPromo);
    if (tri === "prix-desc") return [...rows].sort((a, b) => b.prixPromo - a.prixPromo);
    if (tri === "titre") return [...rows].sort((a, b) => titreComplet(a.slug, a.titre).localeCompare(titreComplet(b.slug, b.titre), "fr"));
    return rows;
  }, [formations, domaine, query, tri]);

  return (
    <div className="catalogue">
      <aside className="catalogue-side card">
        <h2>Catégories</h2>
        <div className="catalogue-cats">
          <button type="button" onClick={() => setDomaine("")}
            className={"cat-btn" + (domaine === "" ? " on" : "")}
            aria-pressed={domaine === ""}>
            <span>Toutes les catégories</span><span className="cat-count catalogue-cat-count">{formations.length}</span>
          </button>
          {domaines.map((d) => (
            <button key={d} type="button" onClick={() => setDomaine(d)}
              className={"cat-btn" + (domaine === d ? " on" : "")}
              aria-pressed={domaine === d}>
              <span>{d}</span>
              <span className="cat-count catalogue-cat-count">
                {formations.filter((f) => domaineDe(f.slug) === d).length}
              </span>
            </button>
          ))}
        </div>
        <div className="catalogue-vip catalogue-vip-visible">
          <p className="vip-line">♛ Pack intégral VIP</p>
          <p>Toutes les formations actuelles et à venir, gratuitement — 150 000 FCFA.</p>
          <a className="btn btn-gold btn-sm" href={
            moi?.estAdmin ? "/gestion" : moi?.connecte ? "/choisir" : "/inscription"}>
            {moi?.estAdmin ? "Gestion de l'académie" : moi?.connecte ? "Devenir VIP" : "S'inscrire"}
          </a>
        </div>
      </aside>
      <div className="catalogue-main">
        <div className="catalogue-tools">
          <label className="catalogue-search">
            <span className="sr-only">Rechercher une formation</span>
            <input placeholder="Rechercher une formation…"
              value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <label className="catalogue-sort">
            Trier par
            <select aria-label="Trier les formations" value={tri}
              onChange={(e) => setTri(e.target.value)}>
              <option value="pertinence">Pertinence</option>
              <option value="prix-asc">Prix croissant</option>
              <option value="prix-desc">Prix décroissant</option>
              <option value="titre">Titre A → Z</option>
            </select>
          </label>
        </div>
        <p className="catalogue-count">
          {filtrees.length} formation{filtrees.length > 1 ? "s" : ""}
          {domaine ? ` — ${domaine}` : ""}
        </p>
        <div className="grid courses-grid">
          {filtrees.map((f) => <CourseCard key={f.slug} f={f} />)}
        </div>
        {filtrees.length === 0 && (
          <p className="empty catalogue-empty">
            Aucune formation ne correspond à votre recherche.
          </p>
        )}
      </div>
    </div>
  );
}
