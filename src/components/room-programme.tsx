"use client";
import { useEffect, useState } from "react";

// Programme de la formation (lot C) : cases « terminé » par leçon,
// progression conservée localement sur l'appareil de l'élève
// (aucune table dédiée pour le moment — limite assumée et affichée).
export type ModuleProgramme = {
  id: string;
  titre: string;
  epingle: boolean;
  lecons: { id: string; titre: string; contenu: string | null; epingle: boolean }[];
};

export default function RoomProgramme({
  slug,
  modules,
}: {
  slug: string;
  modules: ModuleProgramme[];
}) {
  const cle = `hicfnd-progression-${slug}`;
  const [terminees, setTerminees] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const brut = window.localStorage.getItem(cle);
      if (brut) setTerminees(new Set(JSON.parse(brut) as string[]));
    } catch { /* progression locale indisponible */ }
  }, [cle]);

  function basculer(id: string, fait: boolean) {
    setTerminees((prev) => {
      const copie = new Set(prev);
      if (fait) copie.add(id); else copie.delete(id);
      try {
        window.localStorage.setItem(cle, JSON.stringify([...copie]));
      } catch { /* ignore */ }
      return copie;
    });
  }

  const total = modules.reduce((n, m) => n + m.lecons.length, 0);
  const faites = modules.reduce(
    (n, m) => n + m.lecons.filter((l) => terminees.has(l.id)).length, 0,
  );

  return (
    <section className="panel">
      <h2>Programme de la formation</h2>
      {total > 0 && (
        <p className="note" style={{ marginTop: 0 }}>
          {faites}/{total} leçon{total > 1 ? "s" : ""} terminée{faites > 1 ? "s" : ""} —
          cochez « terminé » au fur et à mesure (progression conservée sur cet appareil).
        </p>
      )}
      {modules.length === 0 ? (
        <p className="note">
          Programme en préparation : les modules et leçons de cette salle
          arrivent bientôt ici. En attendant, posez vos questions dans la
          discussion directe de la salle ci-dessus.
        </p>
      ) : (
        modules.map((m, i) => (
          <div key={m.id} style={{ marginTop: i ? 22 : 8 }}>
            <h3>
              <span style={{ color: "#c9a227", marginRight: 8 }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              {m.titre}
              {m.epingle ? " · épinglé" : ""}
              <span className="note" style={{ marginLeft: 10 }}>
                {m.lecons.filter((l) => terminees.has(l.id)).length}/{m.lecons.length} leçons
              </span>
            </h3>
            {m.lecons.length === 0 && <p className="note">Contenu en préparation.</p>}
            {m.lecons.map((l) => {
              const fait = terminees.has(l.id);
              return (
                <article key={l.id} style={{ marginTop: 12 }}>
                  <label style={{
                    display: "flex", gap: 10, alignItems: "center",
                    fontWeight: 700, cursor: "pointer",
                  }}>
                    <input
                      type="checkbox"
                      checked={fait}
                      onChange={(e) => basculer(l.id, e.target.checked)}
                      style={{ width: "auto" }}
                      aria-label={`Marquer « ${l.titre} » comme terminée`}
                    />
                    <span style={fait ? { color: "#4c5a75" } : undefined}>
                      {l.titre}{l.epingle ? " · épinglée" : ""}
                    </span>
                    <span className="note">{fait ? "terminé ✓" : "terminé"}</span>
                  </label>
                  {l.contenu && (
                    <p style={{ whiteSpace: "pre-wrap", marginLeft: 28 }}>{l.contenu}</p>
                  )}
                </article>
              );
            })}
          </div>
        ))
      )}
    </section>
  );
}
