"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LiveRoom from "@/components/live-room";

// Panneau de salle (lot B) : séances live pour tous les autorisés,
// et pour le propriétaire : modifier la formation, publier du contenu
// (via l'API admin formations existante) et gérer les directs.
// Aucun style global ajouté : classes existantes + styles inline.

type Seance = {
  id: string;
  course_id: string | null;
  titre: string;
  description?: string | null;
  debut: string;
  duree_min: number;
  statut: "programme" | "en_direct" | "termine" | "annule";
};
type FormationAdmin = {
  id: string;
  slug: string;
  titre: string;
  description: string | null;
  prix_normal: number | null;
  prix_promo: number;
  publie: boolean;
  ordre: number;
};

const btn: React.CSSProperties = {
  border: "1px solid var(--line2, #d8d2c4)",
  background: "#fff",
  color: "var(--navy, #0a1f44)",
  borderRadius: 999,
  padding: "9px 15px",
  fontWeight: 700,
  cursor: "pointer",
  fontSize: 14,
  width: "auto",
};
const btnNavy: React.CSSProperties = {
  ...btn,
  background: "var(--navy, #0a1f44)",
  color: "#fff",
  borderColor: "var(--navy, #0a1f44)",
};
const btnDanger: React.CSSProperties = {
  ...btn, background: "#8c1d18", color: "#fff", borderColor: "#8c1d18",
};
const badge = (fond: string): React.CSSProperties => ({
  background: fond, color: "#fff", borderRadius: 999,
  padding: "3px 11px", fontWeight: 800, fontSize: 12,
});
const LIBELLE_STATUT: Record<Seance["statut"], string> = {
  programme: "Programmé",
  en_direct: "EN DIRECT",
  termine: "Terminé",
  annule: "Annulé",
};
const COULEUR_STATUT: Record<Seance["statut"], string> = {
  programme: "#0a1f44",
  en_direct: "#8c1d18",
  termine: "#5b6472",
  annule: "#5b6472",
};

function formaterDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      weekday: "long", day: "numeric", month: "long",
      hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lome",
    }).format(new Date(iso)) + " (heure de Lomé)";
  } catch {
    return iso;
  }
}

async function poster(url: string, corps: Record<string, unknown>) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corps),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Action refusée par le serveur.");
  return d;
}

export default function RoomOwnerPanel({
  slug,
  titre,
  admin,
  autorise,
  courseId,
}: {
  slug: string;
  titre: string;
  admin: boolean;
  autorise: boolean;
  courseId?: string | null;
}) {
  const router = useRouter();
  const [seances, setSeances] = useState<Seance[]>([]);
  const [idFormation, setIdFormation] = useState<string | null>(courseId ?? null);
  const [erreurLive, setErreurLive] = useState("");
  const [charge, setCharge] = useState(true);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // Formulaire séance (programmer / reprogrammer).
  const [seanceEnEdition, setSeanceEnEdition] = useState<string | null>(null);
  const [sTitre, setSTitre] = useState("");
  const [sDate, setSDate] = useState("");
  const [sHeure, setSHeure] = useState("");
  const [sDuree, setSDuree] = useState("60");
  const [sDescription, setSDescription] = useState("");
  const [viderOuvert, setViderOuvert] = useState(false);
  const [viderConfirmation, setViderConfirmation] = useState("");

  // Formulaire publication.
  const [pType, setPType] = useState("lecon");
  const [pTitre, setPTitre] = useState("");
  const [pTexte, setPTexte] = useState("");
  const [pUrl, setPUrl] = useState("");
  const [pEpingle, setPEpingle] = useState(false);

  // Formulaire formation (admin).
  const [formation, setFormation] = useState<FormationAdmin | null>(null);
  const [fTitre, setFTitre] = useState("");
  const [fDescription, setFDescription] = useState("");
  const [fPrixPromo, setFPrixPromo] = useState("");
  const [fPrixNormal, setFPrixNormal] = useState("");

  const chargerSeances = useCallback(async () => {
    try {
      const r = await fetch(`/api/live?slug=${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setErreurLive(d.error || "Séances live indisponibles pour le moment.");
        setSeances([]);
      } else {
        setErreurLive("");
        setSeances(d.seances ?? []);
        if (d.course?.id) setIdFormation(d.course.id);
      }
    } catch {
      setErreurLive("Séances live indisponibles pour le moment.");
    } finally {
      setCharge(false);
    }
  }, [slug]);

  useEffect(() => {
    if (!autorise) return;
    void chargerSeances();
    const t = setInterval(() => void chargerSeances(), 20_000);
    return () => clearInterval(t);
  }, [autorise, chargerSeances]);

  useEffect(() => {
    if (!admin || !autorise) return;
    fetch("/api/admin/formations", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const f = (d.formations ?? []).find(
          (x: FormationAdmin) => x.slug === slug,
        ) as FormationAdmin | undefined;
        if (f) {
          setFormation(f);
          setIdFormation((prev) => prev ?? f.id);
          setFTitre(f.titre);
          setFDescription(f.description ?? "");
          setFPrixPromo(String(f.prix_promo));
          setFPrixNormal(f.prix_normal ? String(f.prix_normal) : "");
        }
      })
      .catch(() => undefined);
  }, [admin, autorise, slug]);

  if (!autorise) return null;

  const enDirect = seances.find((s) => s.statut === "en_direct");
  const aVenir = seances
    .filter((s) => s.statut === "programme")
    .sort((a, b) => a.debut.localeCompare(b.debut));
  const passees = seances.filter(
    (s) => s.statut === "termine" || s.statut === "annule",
  );

  async function agirLive(corps: Record<string, unknown>, succes: string) {
    setBusy(true);
    setMsg("");
    try {
      const d = await poster("/api/live", corps);
      setMsg(d.avertissement || succes);
      await chargerSeances();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Action refusée.");
    } finally {
      setBusy(false);
    }
  }

  async function soumettreSeance(e: React.FormEvent) {
    e.preventDefault();
    const debutLocal = new Date(`${sDate}T${sHeure}`);
    if (!sTitre.trim() || Number.isNaN(debutLocal.getTime())) {
      setMsg("Titre, date et heure de la séance requis.");
      return;
    }
    const corps = {
      titre: sTitre.trim(),
      description: sDescription.trim(),
      debut: debutLocal.toISOString(),
      duree_min: Number(sDuree) || 60,
    };
    if (seanceEnEdition) {
      await agirLive(
        { action: "reprogrammer", id: seanceEnEdition, ...corps },
        "Séance reprogrammée.",
      );
      setSeanceEnEdition(null);
    } else {
      await agirLive(
        { action: "programmer", slug, course_id: idFormation ?? undefined, ...corps },
        "Séance live programmée : les élèves inscrits la voient dans la salle.",
      );
    }
    setSTitre("");
    setSDescription("");
  }

  function preparerReprogrammation(s: Seance) {
    const d = new Date(s.debut);
    const pad = (n: number) => String(n).padStart(2, "0");
    setSeanceEnEdition(s.id);
    setSTitre(s.titre);
    setSDescription(s.description ?? "");
    setSDate(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
    setSHeure(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
    setSDuree(String(s.duree_min));
    setMsg("Modifiez la date/heure puis validez la reprogrammation ci-dessus.");
  }

  async function publier(e: React.FormEvent) {
    e.preventDefault();
    if (!idFormation) {
      setMsg("Formation introuvable en base : publiez-la d'abord depuis Gestion.");
      return;
    }
    if (!pTitre.trim()) {
      setMsg("Titre du contenu requis.");
      return;
    }
    let contenu = pTexte.trim();
    if (pType === "annonce") contenu = `Annonce :\n${contenu}`;
    if (pType === "video" || pType === "document") {
      let urlOk = false;
      try {
        const u = new URL(pUrl.trim());
        urlOk = u.protocol === "https:" || u.protocol === "http:";
      } catch { urlOk = false; }
      if (!urlOk) {
        setMsg("Lien valide requis (https://…) pour une vidéo ou un document.");
        return;
      }
      const etiquette = pType === "video" ? "Vidéo" : "Document";
      contenu = `${etiquette} : ${pUrl.trim()}${contenu ? `\n\n${contenu}` : ""}`;
    }
    setBusy(true);
    setMsg("");
    try {
      await poster("/api/admin/formations", {
        action: "contenu",
        course_id: idFormation,
        titre: pTitre.trim(),
        contenu,
        epingle: pEpingle || pType === "annonce",
      });
      setMsg("Publié dans la salle. La page se met à jour…");
      setPTitre("");
      setPTexte("");
      setPUrl("");
      setPEpingle(false);
      router.refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Publication refusée.");
    } finally {
      setBusy(false);
    }
  }

  async function sauverFormation(e: React.FormEvent) {
    e.preventDefault();
    if (!formation) return;
    setBusy(true);
    setMsg("");
    try {
      await poster("/api/admin/formations", {
        action: "formation",
        slug,
        titre: fTitre.trim() || formation.titre,
        description: fDescription,
        prix_promo: Number(fPrixPromo),
        prix_normal: fPrixNormal ? Number(fPrixNormal) : null,
        ordre: formation.ordre,
        publie: formation.publie,
      });
      setMsg("Formation mise à jour (titre, description, prix).");
      router.refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Modification refusée.");
    } finally {
      setBusy(false);
    }
  }

  async function viderSalle(e: React.FormEvent) {
    e.preventDefault();
    if (viderConfirmation.trim() !== "VIDER") return;
    setBusy(true);
    setMsg("");
    try {
      const d = await poster("/api/admin/formations", {
        action: "vider-salle", slug, confirmation: "VIDER",
      });
      setMsg(
        `Salle vidée : ${d.modules ?? 0} module(s) et ${d.lessons ?? 0} leçon(s) supprimés. Vous pouvez publier le nouveau contenu.`,
      );
      setViderOuvert(false);
      setViderConfirmation("");
      router.refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Vidage refusé.");
    } finally {
      setBusy(false);
    }
  }

  const ligneSeance = (s: Seance) => (
    <li
      key={s.id}
      style={{
        display: "flex", gap: 10, alignItems: "center",
        flexWrap: "wrap", padding: "10px 0",
        borderTop: "1px solid var(--line2, #e6e0d2)",
      }}
    >
      <span style={badge(COULEUR_STATUT[s.statut])}>
        {LIBELLE_STATUT[s.statut]}
      </span>
      <span style={{ flex: "1 1 220px" }}>
        <b>{s.titre}</b>
        <br />
        <span className="note">
          {formaterDate(s.debut)} · {s.duree_min} min
          {!s.course_id ? " · Toute l'académie" : ""}
        </span>
        {s.description && (
          <>
            <br />
            <span className="note">{s.description}</span>
          </>
        )}
      </span>
      {admin && s.statut === "programme" && (
        <>
          <button
            type="button" style={btnNavy} disabled={busy}
            onClick={() => void agirLive(
              { action: "lancer", id: s.id },
              "Direct lancé : rejoignez-le ci-dessus, les élèves peuvent entrer.",
            )}
          >
            Lancer le direct
          </button>
          <button
            type="button" style={btn} disabled={busy}
            onClick={() => preparerReprogrammation(s)}
          >
            Reprogrammer
          </button>
          <button
            type="button" style={btnDanger} disabled={busy}
            onClick={() => {
              if (window.confirm(`Annuler la séance « ${s.titre} » ?`)) {
                void agirLive({ action: "annuler", id: s.id }, "Séance annulée.");
              }
            }}
          >
            Annuler
          </button>
        </>
      )}
      {admin && s.statut === "en_direct" && (
        <button
          type="button" style={btnDanger} disabled={busy}
          onClick={() => {
            if (window.confirm("Terminer le direct pour tous ?")) {
              void agirLive({ action: "terminer", id: s.id }, "Direct terminé.");
            }
          }}
        >
          Terminer le direct
        </button>
      )}
      {admin && (s.statut === "annule" || s.statut === "termine") && (
        <button
          type="button" style={btn} disabled={busy}
          onClick={() => preparerReprogrammation(s)}
        >
          Reprogrammer
        </button>
      )}
    </li>
  );

  const allerA = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      {admin && (
        <section className="panel">
          <h2>Édition de la salle — propriétaire seul</h2>
          <p className="note" style={{ marginTop: 0 }}>
            C&apos;est vous, le propriétaire, qui modifiez cette formation et
            postez vous-même son contenu dans la salle : modules, leçons et
            vidéos, documents, annonces épinglées — et vous organisez vos
            séances live directement dans la salle, juste en dessous.
          </p>
          {msg && <p className="note" role="status"><b>{msg}</b></p>}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" style={btnNavy}
              onClick={() => allerA("modifier-formation")}>
              Modifier les informations de la formation
            </button>
            <button type="button" style={{ ...btn, background: "#d9b64a", borderColor: "#d9b64a" }}
              onClick={() => allerA("publier-salle")}>
              Publier un module ou une annonce
            </button>
            <button type="button" style={{ ...btn, background: "#c62828", color: "#fff", borderColor: "#c62828" }}
              onClick={() => allerA("seances-live-salle")}>
              Organiser une séance live
            </button>
            <button type="button" style={btn} aria-expanded={viderOuvert}
              onClick={() => setViderOuvert(!viderOuvert)}>
              Vider la salle (supprimer l&apos;ancien contenu)
            </button>
          </div>
          {viderOuvert && (
            <form onSubmit={viderSalle} style={{
              marginTop: 16, border: "1px solid #f0c9c9", background: "#fdf2f2",
              borderRadius: 14, padding: 16,
            }}>
              <p className="note" style={{ marginTop: 0, color: "#8c1d18" }}>
                Supprimer tout le contenu pédagogique de cette salle :
                modules, leçons, ressources et annonces (épingles comprises).
                Les étudiants, leurs accès, la discussion de la salle et les
                sessions en direct seront conservés. Cette suppression est
                définitive.
              </p>
              <label htmlFor="vider-confirmation">Écrivez VIDER pour confirmer</label>
              <input
                id="vider-confirmation" value={viderConfirmation}
                onChange={(e) => setViderConfirmation(e.target.value.toUpperCase())}
                style={{ maxWidth: 220, textTransform: "uppercase" }} required
              />
              <p style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="submit" style={btnDanger}
                  disabled={busy || viderConfirmation.trim() !== "VIDER"}>
                  {busy ? "Suppression…" : "Vider définitivement la salle"}
                </button>
                <button type="button" style={btn}
                  onClick={() => { setViderOuvert(false); setViderConfirmation(""); }}>
                  Annuler
                </button>
              </p>
            </form>
          )}
        </section>
      )}
      <section className="panel" id="seances-live-salle">
        <h2>Séances live — {titre}</h2>
        {msg && <p className="note" role="status"><b>{msg}</b></p>}
        {charge ? (
          <p className="note">Chargement des séances…</p>
        ) : erreurLive ? (
          <p className="note">{erreurLive}</p>
        ) : (
          <>
            {enDirect ? (
              <LiveRoom
                key={enDirect.id}
                sessionId={enDirect.id}
                titre={enDirect.titre}
                description={enDirect.description ?? undefined}
                admin={admin}
                onTermine={() => void chargerSeances()}
                onQuitter={() => void chargerSeances()}
              />
            ) : (
              <p className="note">
                Aucun direct en cours.
                {aVenir.length
                  ? " Prochaine séance ci-dessous : revenez à l'heure dite, le bouton pour rejoindre apparaîtra ici."
                  : admin
                    ? " Programmez une séance ci-dessous, puis lancez-la le moment venu."
                    : " Les prochaines séances programmées apparaîtront ici."}
              </p>
            )}
            {(aVenir.length > 0 || enDirect) && (
              <ul style={{ listStyle: "none", padding: 0, margin: "10px 0 0" }}>
                {enDirect && ligneSeance(enDirect)}
                {aVenir.map(ligneSeance)}
              </ul>
            )}
            {passees.length > 0 && (
              <details style={{ marginTop: 12 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700 }}>
                  Séances passées ({passees.length})
                </summary>
                <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                  {passees.slice(0, 10).map(ligneSeance)}
                </ul>
              </details>
            )}
          </>
        )}

        {admin && !erreurLive && (
          <form onSubmit={soumettreSeance} style={{ marginTop: 20 }}>
            <h3 style={{ margin: "0 0 4px" }}>
              {seanceEnEdition
                ? "Reprogrammer la séance"
                : "Programmer une séance live"}
            </h3>
            <label htmlFor="live-titre">Titre de la séance</label>
            <input
              id="live-titre" value={sTitre}
              onChange={(e) => setSTitre(e.target.value.slice(0, 160))}
              placeholder="Ex. Cours en direct : questions et réponses"
              required
            />
            <div
              style={{
                display: "grid", gap: 12,
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              }}
            >
              <div>
                <label htmlFor="live-date">Date</label>
                <input
                  id="live-date" type="date" value={sDate}
                  onChange={(e) => setSDate(e.target.value)} required
                />
              </div>
              <div>
                <label htmlFor="live-heure">Heure</label>
                <input
                  id="live-heure" type="time" value={sHeure}
                  onChange={(e) => setSHeure(e.target.value)} required
                />
              </div>
              <div>
                <label htmlFor="live-duree">Durée (minutes)</label>
                <input
                  id="live-duree" type="number" min={5} max={480}
                  value={sDuree} onChange={(e) => setSDuree(e.target.value)}
                />
              </div>
            </div>
            <label htmlFor="live-description">Description</label>
            <textarea
              id="live-description" value={sDescription} rows={3}
              onChange={(e) => setSDescription(e.target.value.slice(0, 2000))}
              placeholder="Ce que les élèves verront et feront pendant la séance…"
            />
            <p style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="submit" style={btnNavy} disabled={busy}>
                {seanceEnEdition ? "Valider la reprogrammation" : "Programmer la séance"}
              </button>
              {seanceEnEdition && (
                <button
                  type="button" style={btn}
                  onClick={() => { setSeanceEnEdition(null); setSTitre(""); }}
                >
                  Annuler l&apos;édition
                </button>
              )}
            </p>
          </form>
        )}
      </section>

      {admin && (
        <section className="panel" id="publier-salle">
          <h2>Publier dans cette salle</h2>
          <p className="note" style={{ marginTop: 0 }}>
            Module, leçon, vidéo (lien), document (lien) ou annonce épinglée —
            visible immédiatement par les élèves inscrits.
          </p>
          <form onSubmit={publier}>
            <label htmlFor="pub-type">Type de contenu</label>
            <select
              id="pub-type" value={pType}
              onChange={(e) => setPType(e.target.value)}
            >
              <option value="module">Module (chapitre)</option>
              <option value="lecon">Leçon (texte)</option>
              <option value="video">Vidéo (lien)</option>
              <option value="document">Document (lien)</option>
              <option value="annonce">Annonce épinglée</option>
            </select>
            <label htmlFor="pub-titre">Titre</label>
            <input
              id="pub-titre" value={pTitre}
              onChange={(e) => setPTitre(e.target.value.slice(0, 200))}
              placeholder="Ex. Module 1 : les bases"
              required
            />
            {(pType === "video" || pType === "document") && (
              <>
                <label htmlFor="pub-url">
                  Lien {pType === "video" ? "de la vidéo" : "du document"} (https://…)
                </label>
                <input
                  id="pub-url" type="url" value={pUrl}
                  onChange={(e) => setPUrl(e.target.value)}
                  placeholder="https://…"
                  required
                />
              </>
            )}
            <label htmlFor="pub-texte">
              {pType === "annonce" ? "Texte de l'annonce" : "Texte / description"}
            </label>
            <textarea
              id="pub-texte" value={pTexte} rows={5}
              onChange={(e) => setPTexte(e.target.value)}
              placeholder="Contenu visible dans la salle…"
            />
            <label
              style={{
                display: "flex", gap: 10, alignItems: "center",
                fontWeight: 400, marginTop: 14,
              }}
            >
              <input
                type="checkbox" checked={pEpingle || pType === "annonce"}
                disabled={pType === "annonce"}
                onChange={(e) => setPEpingle(e.target.checked)}
                style={{ width: "auto" }}
              />
              Épingler en haut de la salle
            </label>
            <p>
              <button type="submit" style={btnNavy} disabled={busy}>
                Publier dans la salle
              </button>
            </p>
          </form>
        </section>
      )}

      {admin && (
        <section className="panel" id="modifier-formation">
          <h2>Modifier cette formation</h2>
          {formation ? (
            <form onSubmit={sauverFormation}>
              <label htmlFor="f-titre">Titre</label>
              <input
                id="f-titre" value={fTitre}
                onChange={(e) => setFTitre(e.target.value)}
                required
              />
              <label htmlFor="f-description">Description</label>
              <textarea
                id="f-description" value={fDescription} rows={4}
                onChange={(e) => setFDescription(e.target.value)}
              />
              <div
                style={{
                  display: "grid", gap: 12,
                  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                }}
              >
                <div>
                  <label htmlFor="f-prix-promo">Prix actuel (FCFA)</label>
                  <input
                    id="f-prix-promo" type="number" min={0} value={fPrixPromo}
                    onChange={(e) => setFPrixPromo(e.target.value)} required
                  />
                </div>
                <div>
                  <label htmlFor="f-prix-normal">Prix barré (FCFA, optionnel)</label>
                  <input
                    id="f-prix-normal" type="number" min={0} value={fPrixNormal}
                    onChange={(e) => setFPrixNormal(e.target.value)}
                  />
                </div>
              </div>
              <p style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <button type="submit" style={btnNavy} disabled={busy}>
                  Enregistrer la formation
                </button>
                <a href="/gestion"><b>Toute la gestion de l&apos;académie</b></a>
              </p>
            </form>
          ) : (
            <p className="note">
              Cette formation n&apos;est pas encore en base : créez-la ou
              modifiez-la depuis{" "}
              <a href="/gestion"><b>Gestion de l&apos;académie</b></a>.
            </p>
          )}
        </section>
      )}
    </>
  );
}
