"use client";
import { useCallback, useEffect, useState } from "react";
import { AppShell, AppTitle } from "@/components/app-shell";
import { CourseVisual } from "@/components/course-visual";
import { Icon } from "@/components/ui";
import { useMe, deconnexion, type Moi } from "@/components/me-client";
import LiveRoom from "@/components/live-room";

const fmt = (n: number) => n.toLocaleString("fr-FR");
// Les 13 onglets membre exacts de l'artefact approuvé : tableau de
// bord, mes formations, salles, chat universel (/chat), séances live,
// certificats, paramètres, choisir mes formations (/choisir),
// bibliothèque, paiements, assistance, ma progression, notifications.
const VUES = ["tableau-de-bord", "mes-formations", "salles", "seances-live",
  "certificats", "parametres", "bibliotheque", "paiements", "assistance",
  "progression", "notifications"] as const;
type Vue = (typeof VUES)[number];

// Espace étudiant complet (charte) : sidebar navy, vues internes sans
// rechargement, données réelles /api/me partagé, états vides honnêtes.
export function MonEspaceClient() {
  const moi = useMe();
  const [vue, setVue] = useState<Vue>("tableau-de-bord");
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("vue");
    // Ancien lien ?vue=sessions : même vue, nouveau libellé Séances live.
    if (v === "sessions") setVue("seances-live");
    else if (v && (VUES as readonly string[]).includes(v)) setVue(v as Vue);
  }, []);
  const naviguer = (id: string) => {
    if (!(VUES as readonly string[]).includes(id)) return;
    setVue(id as Vue);
    const url = id === "tableau-de-bord" ? "/mon-espace" : `/mon-espace?vue=${id}`;
    window.history.replaceState(null, "", url);
    window.scrollTo({ top: 0 });
  };

  if (!moi) {
    return (
      <AppShell variant="member" active={vue} onNavigate={naviguer}>
        <section className="panel"><p className="note">Chargement de votre espace…</p></section>
      </AppShell>
    );
  }
  if (!moi.connecte) {
    return (
      <div className="app-guest">
        <AppTitle title="Espace réservé aux membres"
          body="Connectez-vous pour retrouver vos salles de cours, ou rejoignez l'académie pour commencer votre parcours." />
        <p className="app-guest-ctas">
          <a className="btn btn-navy" href="/connexion">Se connecter</a>
          <a className="btn btn-white" href="/inscription">Rejoindre l&apos;académie</a>
        </p>
      </div>
    );
  }
  return (
    <AppShell variant="member" active={vue} onNavigate={naviguer}>
      {vue === "tableau-de-bord" && <Dashboard moi={moi} naviguer={naviguer} />}
      {vue === "mes-formations" && <MesFormations moi={moi} />}
      {vue === "salles" && <Salles moi={moi} />}
      {vue === "progression" && <Progression moi={moi} />}
      {vue === "seances-live" && <SeancesLive moi={moi} />}
      {vue === "certificats" && <Certificats moi={moi} />}
      {vue === "paiements" && <Paiements moi={moi} />}
      {vue === "notifications" && <Notifications moi={moi} />}
      {vue === "bibliotheque" && <Bibliotheque moi={moi} />}
      {vue === "assistance" && <Assistance moi={moi} naviguer={naviguer} />}
      {vue === "parametres" && <Parametres moi={moi} />}
    </AppShell>
  );
}


type SeanceLive = { id: string; titre: string; description?: string | null;
  debut: string; duree_min: number;
  statut: string; slug?: string | null; formation?: string | null;
  course_id?: string | null };
function useSeancesLive() {
  const [seances, setSeances] = useState<SeanceLive[] | null>(null);
  const [indispo, setIndispo] = useState(false);
  const charger = useCallback(async () => {
    try {
      const r = await fetch("/api/live?toutes=1", { cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setIndispo(true); setSeances([]); return; }
      setIndispo(false); setSeances(d.seances ?? []);
    } catch { setIndispo(true); setSeances([]); }
  }, []);
  useEffect(() => {
    void charger();
    const t = setInterval(() => void charger(), 30000);
    return () => clearInterval(t);
  }, [charger]);
  return { seances, indispo, rechargerSeances: charger };
}
function BandeauLive() {
  const { seances } = useSeancesLive();
  const directs = (seances ?? []).filter((x) => x.statut === "en_direct");
  if (!directs.length) return null;
  return (<>
    {directs.map((x) => (
      <section key={x.id} className="owner-band" role="alert">
        <div><h2>🔴 EN DIRECT — {x.titre}</h2>
          <p>{x.formation ? `${x.formation} · ` : ""}Le live se déroule directement dans le site.</p></div>
        <a className="btn btn-gold" href={x.slug ? `/salles/${x.slug}` : "/mon-espace?vue=seances-live"}>Rejoindre le live maintenant</a>
      </section>))}
  </>);
}

function Dashboard({ moi, naviguer }: { moi: Moi; naviguer: (id: string) => void }) {
  const { seances } = useSeancesLive();
  const prochains = (seances ?? []).filter((x) => x.statut !== "termine" && x.statut !== "annule").length;
  const formations = moi.formations ?? [];
  const certs = (moi.certificats ?? []).filter((c) => c.statut === "valide");
  const lecons = formations.reduce((s, f) => s + (f.lecons ?? 0), 0);
  const prenom = (moi.nom || "").trim().split(" ")[0];
  return (
    <>
      <AppTitle title={`Bienvenue${prenom ? `, ${prenom}` : ""}`}
        body="Votre espace personnel : vos salles, votre progression, vos prochains directs et la vie de l'académie." />
      <BandeauLive />
      {moi.estAdmin ? (
        <section className="owner-band">
          <div>
            <h2>Accès propriétaire reconnu</h2>
            <p>Toutes les formations et toutes les salles vous sont accessibles.
              Ouvrez une salle pour publier, ou rejoignez la gestion de l&apos;académie.</p>
          </div>
          <a className="btn btn-gold" href="/gestion">Gestion de l&apos;académie →</a>
          <button type="button" className="btn btn-outline-light"
            onClick={() => naviguer("mes-formations")}>Mes formations</button>
        </section>
      ) : moi.vip ? (
        <section className="owner-band">
          <span className="vip-badge">♛ Membre VIP certifié</span>
          <p>Pack intégral actif : toutes les formations actuelles et toutes les
            formations à venir vous sont incluses gratuitement, dès leur publication.</p>
        </section>
      ) : formations.length === 0 ? (
        <section className="owner-band">
          <div>
            <h2>Votre compte est créé. Choisissez vos formations.</h2>
            <p>À la carte, Pack essentiel (60 000 FCFA) ou Pack intégral
              (150 000 FCFA) pour devenir membre VIP certifié avec toutes les
              formations à venir incluses.</p>
          </div>
          <a className="btn btn-gold" href="/choisir">Choisir mes formations →</a>
        </section>
      ) : null}
      {moi.certifie && (
        <section className="panel certifie-band">
          <p><b>Membre certifié.</b> L&apos;équipe de l&apos;académie vous a
            certifié pour votre travail. Votre badge « Membre certifié » est
            visible dans votre espace et dans le chat.</p>
        </section>
      )}
      <div className="stats">
        <div className="stat"><Icon name="grad" size={24} /><b>{formations.length}</b>
          <span>{moi.estAdmin ? "Formations accessibles" : "Formations actives"}</span></div>
        <div className="stat"><Icon name="book" size={24} /><b>{lecons}</b>
          <span>Leçons publiées dans vos salles</span></div>
        <div className="stat"><Icon name="award" size={24} /><b>{certs.length}</b>
          <span>Certificats obtenus</span></div>
        <div className="stat"><Icon name="video" size={24} /><b>{prochains}</b>
          <span>Prochains cours en direct</span></div>
      </div>

      <div className="dash-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Mes formations</h2>
            <button type="button" className="text-link"
              onClick={() => naviguer("mes-formations")}>Tout voir</button>
          </div>
          {formations.length ? (
            <div className="mini-courses">
              {formations.slice(0, 4).map((f) => (
                <a key={f.slug} className="mini-course" href={`/salles/${f.slug}`}>
                  <CourseVisual slug={f.slug} titre={f.titre} />
                  <span className="mini-course-body">
                    <b>{f.titre}</b>
                    <small>{f.lecons ? `${f.modules ?? 0} modules · ${f.lecons} leçons publiées` : "Leçons à venir"}</small>
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <p className="note">Aucune formation pour le moment. Choisissez vos
              formations pour ouvrir vos salles.</p>
          )}
          <p><a className="btn btn-white btn-sm" href="/chat">
            <Icon name="chat" size={16} /> Ouvrir le chat universel</a></p>
        </section>

        <section className="panel">
          <h2><Icon name="video" size={20} /> Séances live</h2>
          <p className="note">{prochains > 0
            ? `${prochains} séance${prochains > 1 ? "s" : ""} live programmée${prochains > 1 ? "s" : ""} ou en direct pour vos formations.`
            : "Aucune séance live programmée pour vos formations pour le moment."}
            {" "}Les séances live se déroulent directement dans le site, dans
            la salle de votre formation, et sont réservées aux membres autorisés.</p>
          <p><button type="button" className="btn btn-white btn-sm"
            onClick={() => naviguer("seances-live")}>
            <Icon name="video" size={16} /> Voir les séances live</button></p>
        </section>

        <section className="panel">
          <h2><Icon name="target" size={20} /> Mon suivi</h2>
          <p className="note">Votre progression, vos paiements et vos
            notifications, toujours accessibles depuis votre tableau de bord.</p>
          <p className="dash-quick">
            <button type="button" className="btn btn-white btn-sm"
              onClick={() => naviguer("progression")}>Ma progression</button>
            <button type="button" className="btn btn-white btn-sm"
              onClick={() => naviguer("paiements")}>Paiements</button>
            <button type="button" className="btn btn-white btn-sm"
              onClick={() => naviguer("notifications")}>Notifications</button>
          </p>
        </section>

        <section className="panel">
          <h2><Icon name="megaphone" size={20} /> Dernières annonces</h2>
          <p className="note">Aucune annonce pour le moment. Les annonces
            épinglées de vos salles apparaissent directement dans chaque salle.</p>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2><Icon name="spark" size={20} /> Notifications</h2>
            <button type="button" className="text-link"
              onClick={() => naviguer("notifications")}>Tout voir</button>
          </div>
          <NotificationsListe moi={moi} limite={3} />
        </section>
      </div>
    </>
  );
}

function MesFormations({ moi }: { moi: Moi }) {
  const formations = moi.formations ?? [];
  return (
    <>
      <AppTitle title="Mes formations"
        body={moi.estAdmin
          ? "Toutes les formations et salles de l'académie vous sont accessibles : ouvrez une salle pour y publier les cours, épingler les contenus importants et discuter avec les étudiants."
          : "Uniquement les formations que vous avez achetées ou qui vous ont été attribuées. Chaque formation ouvre sa propre salle."} />
      {formations.length === 0 ? (
        <div className="empty">
          <b>Aucune formation pour le moment</b>
          <p>Choisissez un pack ou composez votre parcours pour commencer à apprendre.</p>
          <p><a className="btn btn-gold" href="/choisir">Découvrir les formations</a></p>
        </div>
      ) : (
        <div className="grid courses-grid">
          {formations.map((f) => (
            <article key={f.slug} className="card course">
              <a className="cover" href={`/salles/${f.slug}`}
                aria-label={`Entrer dans la salle ${f.titre}`}>
                <CourseVisual slug={f.slug} titre={f.titre} />
              </a>
              <div className="body">
                <div className="course-head">
                  <h3>{f.titre}</h3>
                  <span className="chip">{moi.estAdmin ? "Salle à gérer" : "Salle ouverte"}</span>
                </div>
                <p className="course-meta">
                  {f.lecons ? `${f.modules ?? 0} modules · ${f.lecons} leçons publiées` : "Leçons à venir"}
                </p>
                <a className="btn btn-navy course-cta" href={`/salles/${f.slug}`}>
                  Entrer dans la salle
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function Progression({ moi }: { moi: Moi }) {
  const formations = moi.formations ?? [];
  const lecons = formations.reduce((s, f) => s + (f.lecons ?? 0), 0);
  return (
    <>
      <AppTitle title="Ma progression"
        body="Les modules et leçons réellement publiés dans vos salles." />
      <section className="panel">
        <h2>Progression générale</h2>
        <p className="note">
          {lecons === 0
            ? "Les leçons de vos formations apparaîtront ici dès leur publication par l'équipe de l'académie."
            : `${lecons} leçon${lecons > 1 ? "s" : ""} publiée${lecons > 1 ? "s" : ""} dans vos salles. Le suivi leçon par leçon s'affichera ici au fur et à mesure de votre parcours.`}
        </p>
        {formations.map((f) => (
          <div key={f.slug} className="progress-row">
            <div className="progress-head">
              <b>{f.titre}</b>
              <span>{f.lecons ? `${f.modules ?? 0} modules · ${f.lecons} leçons` : "Leçons à venir"}</span>
            </div>
            {/* Aucun pourcentage inventé : le suivi leçon par leçon
                n'est pas encore enregistré, seuls les comptes réels
                de modules/leçons publiés sont affichés ci-dessus. */}
          </div>
        ))}
        {formations.length === 0 && (
          <div className="empty">Aucune formation ouverte pour le moment.
            <p><a className="btn btn-navy" href="/choisir">Choisir mes formations</a></p>
          </div>
        )}
      </section>
    </>
  );
}

function SeancesLive({ moi }: { moi: Moi }) {
  const formations = moi.formations ?? [];
  const { seances, indispo, rechargerSeances } = useSeancesLive();
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [heure, setHeure] = useState("");
  const [duree, setDuree] = useState("60");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function organiserAcademie(e: React.FormEvent) {
    e.preventDefault();
    const debut = new Date(`${date}T${heure}`);
    if (!titre.trim() || Number.isNaN(debut.getTime())) {
      setMsg("Titre, date et heure de la séance requis.");
      return;
    }
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "programmer", academie: true, titre: titre.trim(),
          description: description.trim(), debut: debut.toISOString(),
          duree_min: Number(duree) || 60,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setMsg(d.error || "Séance refusée par le serveur."); return; }
      setMsg(d.avertissement ||
        "Séance programmée pour toute l'académie : tous les élèves inscrits la voient ici.");
      setTitre("");
      setDescription("");
      await rechargerSeances();
    } catch {
      setMsg("Séance non programmée (réseau lent), réessayez.");
    } finally { setBusy(false); }
  }

  const directsAcademie = (seances ?? []).filter(
    (x) => x.statut === "en_direct" && !x.slug,
  );

  return (
    <>
      <AppTitle title="Séances live"
        body="Les séances live de vos formations et de toute l'académie, directement dans le site : quand le formateur lance le live, vous rejoignez la séance ici même ou dans la salle de la formation, avec votre caméra et votre micro. Aucun lien externe." />
      {directsAcademie.map((x) => (
        <section className="panel" key={x.id}>
          <h2>🔴 EN DIRECT — {x.titre}</h2>
          <p className="note" style={{ marginTop: 0 }}>Toute l&apos;académie</p>
          <LiveRoom sessionId={x.id} titre={x.titre}
            description={x.description ?? undefined}
            admin={!!moi.estAdmin} />
        </section>
      ))}
      <section className="panel">
        <h2>Prochaines sessions</h2>
        {seances && seances.length > 0 && (
          <div className="mini-courses">
            {seances.map((x) => {
              const contenu = (
                <span className="mini-course-body">
                  <b>{x.statut === "en_direct" ? "🔴 EN DIRECT — " : ""}{x.titre}</b>
                  <small>{x.formation ?? ""} · {new Date(x.debut).toLocaleString("fr-FR", { timeZone: "Africa/Lome" })} · {x.duree_min} min{x.statut === "en_direct" ? " · Rejoindre le live maintenant" : ""}</small>
                  {x.description && <small style={{ display: "block" }}>{x.description}</small>}
                </span>
              );
              return x.slug ? (
                <a key={x.id} className="mini-course" href={`/salles/${x.slug}`}>{contenu}</a>
              ) : (
                <div key={x.id} className="mini-course">{contenu}</div>
              );
            })}
          </div>)}
        {indispo && <p className="note">Les séances live sont en cours d&apos;activation côté base de données.</p>}
        {seances !== null && seances.length === 0 && (
        <div className="empty">
          <b>Aucune séance live programmée pour le moment</b>
          <p>Les séances live sont annoncées ici et dans vos salles, et
            s&apos;y déroulent directement, dans le site.</p>
          <p><a className="btn btn-navy" href="/mon-espace?vue=salles">Voir mes salles</a></p>
        </div>)}
        {formations.length > 0 && (
          <div className="mini-courses">
            {formations.map((f) => (
              <a key={f.slug} className="mini-course" href={`/salles/${f.slug}`}>
                <CourseVisual slug={f.slug} titre={f.titre} />
                <span className="mini-course-body">
                  <b>{f.titre}</b>
                  <small>Séances live dans cette salle</small>
                </span>
              </a>
            ))}
          </div>
        )}
      </section>
      {moi.estAdmin && (
        <section className="panel">
          <h2>Organiser une séance live pour toute l&apos;académie</h2>
          <p className="note" style={{ marginTop: 0 }}>
            Visible par tous les élèves inscrits connectés. Pour une séance
            dans une salle précise, ouvrez la salle de la formation : vous y
            programmerez et lancerez le live directement.
          </p>
          {msg && <p className="note" role="status"><b>{msg}</b></p>}
          <form onSubmit={organiserAcademie}>
            <label htmlFor="academie-live-titre">Titre de la séance live</label>
            <input id="academie-live-titre" value={titre} required
              onChange={(e) => setTitre(e.target.value.slice(0, 160))}
              placeholder="Ex. Grande séance questions-réponses" />
            <div style={{
              display: "grid", gap: 12,
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            }}>
              <div>
                <label htmlFor="academie-live-date">Date</label>
                <input id="academie-live-date" type="date" value={date} required
                  onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <label htmlFor="academie-live-heure">Heure</label>
                <input id="academie-live-heure" type="time" value={heure} required
                  onChange={(e) => setHeure(e.target.value)} />
              </div>
              <div>
                <label htmlFor="academie-live-duree">Durée (minutes)</label>
                <input id="academie-live-duree" type="number" min={5} max={480}
                  value={duree} onChange={(e) => setDuree(e.target.value)} />
              </div>
            </div>
            <label htmlFor="academie-live-description">Description</label>
            <textarea id="academie-live-description" value={description} rows={3}
              onChange={(e) => setDescription(e.target.value.slice(0, 2000))}
              placeholder="Ce que les élèves verront et feront pendant la séance…" />
            <p>
              <button type="submit" className="btn btn-navy" style={{ width: "auto" }}
                disabled={busy}>
                {busy ? "Programmation…" : "Organiser pour toute l'académie"}
              </button>
            </p>
          </form>
        </section>
      )}
    </>
  );
}

function Salles({ moi }: { moi: Moi }) {
  const formations = moi.formations ?? [];
  return (
    <>
      <AppTitle title="Salles"
        body={moi.estAdmin
          ? "Toutes les salles de l'académie vous sont accessibles : entrez dans une salle pour y publier les cours, annoncer les séances live et discuter avec les étudiants."
          : "Les salles de vos formations accessibles : cours, ressources, séances live dans le site et discussion directe avec l'équipe de l'académie."} />
      {formations.length === 0 ? (
        <div className="empty">
          <b>Aucune salle ouverte pour le moment</b>
          <p>Choisissez une formation ou un pack : sa salle s&apos;ouvrira ici
            après confirmation de votre paiement.</p>
          <p><a className="btn btn-gold" href="/choisir">Choisir mes formations</a></p>
        </div>
      ) : (
        <div className="grid courses-grid">
          {formations.map((f) => (
            <article key={f.slug} className="card course">
              <a className="cover" href={`/salles/${f.slug}`}
                aria-label={`Entrer dans la salle ${f.titre}`}>
                <CourseVisual slug={f.slug} titre={f.titre} />
              </a>
              <div className="body">
                <div className="course-head">
                  <h3>{f.titre}</h3>
                  <span className="chip">{moi.estAdmin ? "Salle à gérer" : "Salle ouverte"}</span>
                </div>
                <p className="course-meta">
                  {f.lecons ? `${f.modules ?? 0} modules · ${f.lecons} leçons publiées` : "Leçons à venir"}
                </p>
                <a className="btn btn-navy course-cta" href={`/salles/${f.slug}`}>
                  Entrer dans la salle
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function Certificats({ moi }: { moi: Moi }) {
  const certs = moi.certificats ?? [];
  return (
    <>
      <AppTitle title="Certificats"
        body="Chaque certificat porte un numéro unique, vérifiable publiquement." />
      <section className="panel">
        {certs.length ? (
          <div className="table-wrap"><table className="admin-table">
            <thead><tr><th>Numéro</th><th>Formation</th><th>Statut</th><th>Date</th></tr></thead>
            <tbody>{certs.map((c) => (
              <tr key={c.numero}>
                <td data-label="Numéro">{c.numero}</td>
                <td data-label="Formation">{c.formation}</td>
                <td data-label="Statut">{c.statut === "valide" ? "Valide" : "Révoqué"}</td>
                <td data-label="Date">{new Date(c.created_at).toLocaleDateString("fr-FR")}</td>
              </tr>))}</tbody>
          </table></div>
        ) : (
          <div className="empty">
            <b>Aucun certificat pour le moment</b>
            <p>Terminez les leçons de votre formation puis réussissez
              l&apos;examen de fin de formation pour obtenir votre certificat
              vérifiable par son numéro unique.</p>
            <p><a className="btn btn-white" href="/#certificat">Vérifier un certificat</a></p>
          </div>
        )}
      </section>
    </>
  );
}

function Paiements({ moi }: { moi: Moi }) {
  const paiements = moi.paiements ?? [];
  const total = paiements.filter((p) => p.statut === "paid")
    .reduce((s, p) => s + p.montant, 0);
  const libelle = (s: string) => s === "paid" ? "Confirmé"
    : s === "pending" ? "En attente de confirmation"
    : s === "failed" ? "Échoué" : s === "cancelled" ? "Annulé" : s;
  return (
    <>
      <AppTitle title="Paiements"
        body="Vos paiements réels SasPay. Seuls les paiements confirmés ouvrent vos salles." />
      <section className="panel">
        <p className="note">Total confirmé : <b>{fmt(total)} FCFA</b></p>
        {paiements.length ? (
          <div className="table-wrap"><table className="admin-table">
            <thead><tr><th>Montant</th><th>Statut</th><th>Référence</th><th>Date</th></tr></thead>
            <tbody>{paiements.map((p, i) => (
              <tr key={`${p.reference ?? i}-${p.created_at}`}>
                <td data-label="Montant">{fmt(p.montant)} FCFA</td>
                <td data-label="Statut">{libelle(p.statut)}</td>
                <td data-label="Référence">{p.reference ?? "—"}</td>
                <td data-label="Date">{new Date(p.created_at).toLocaleDateString("fr-FR")}</td>
              </tr>))}</tbody>
          </table></div>
        ) : (
          <div className="empty">
            <b>Aucun paiement enregistré</b>
            <p>Choisissez vos formations ou un pack : Pack essentiel 60 000 FCFA,
              Pack intégral 150 000 FCFA (membre VIP certifié).</p>
            <p><a className="btn btn-gold" href="/choisir">Choisir mes formations</a></p>
          </div>
        )}
      </section>
    </>
  );
}

function NotificationsListe({ moi, limite }: { moi: Moi; limite?: number }) {
  // Notifications = événements réels du compte (paiements confirmés,
  // certificats émis). Aucune notification inventée.
  const evenements = [
    ...(moi.paiements ?? []).filter((p) => p.statut === "paid").map((p) => ({
      titre: "Paiement confirmé",
      corps: `${fmt(p.montant)} FCFA confirmés par SasPay : vos salles sont ouvertes.`,
      date: p.created_at,
    })),
    ...(moi.certificats ?? []).map((c) => ({
      titre: "Certificat émis",
      corps: `${c.formation} — numéro ${c.numero}.`,
      date: c.created_at,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const liste = limite ? evenements.slice(0, limite) : evenements;
  if (!liste.length) return <p className="note">Aucune notification.</p>;
  return (
    <div className="notif-list">
      {liste.map((n, i) => (
        <article key={`${n.titre}-${n.date}-${i}`} className="notif">
          <b>{n.titre}</b>
          <p>{n.corps}</p>
          <small>{new Date(n.date).toLocaleDateString("fr-FR")}</small>
        </article>
      ))}
    </div>
  );
}

function Notifications({ moi }: { moi: Moi }) {
  return (
    <>
      <AppTitle title="Notifications"
        body="Les événements réels de votre compte : paiements confirmés et certificats émis." />
      <section className="panel"><NotificationsListe moi={moi} /></section>
    </>
  );
}

function Bibliotheque({ moi }: { moi: Moi }) {
  // Bibliothèque pédagogique : les supports réellement publiés vivent
  // dans les salles (modules/leçons comptés en base via /api/me).
  // Aucun document inventé : sans leçon publiée, état vide honnête.
  const formations = moi.formations ?? [];
  const avecSupports = formations.filter((f) => (f.lecons ?? 0) > 0);
  const totalLecons = formations.reduce((s, f) => s + (f.lecons ?? 0), 0);
  return (
    <>
      <AppTitle title="Bibliothèque"
        body="Guides, documents et supports de cours publiés dans vos salles. Chaque support respecte sa règle d'accès : uniquement les étudiants de la formation concernée." />
      <section className="panel">
        <p className="note"><b>{totalLecons}</b> leçon{totalLecons > 1 ? "s" : ""} publiée{totalLecons > 1 ? "s" : ""}
          {" "}dans vos salles, sur <b>{formations.length}</b> formation{formations.length > 1 ? "s" : ""} accessible{formations.length > 1 ? "s" : ""}.</p>
        {avecSupports.length ? (
          <div className="mini-courses">
            {avecSupports.map((f) => (
              <a key={f.slug} className="mini-course" href={`/salles/${f.slug}`}>
                <CourseVisual slug={f.slug} titre={f.titre} />
                <span className="mini-course-body">
                  <b>{f.titre}</b>
                  <small>{f.modules ?? 0} modules · {f.lecons} leçons et supports publiés — ouvrir la salle</small>
                </span>
              </a>
            ))}
          </div>
        ) : (
          <div className="empty">
            <b>Aucun support publié pour le moment</b>
            <p>{formations.length
              ? "Les guides et documents de vos formations apparaîtront ici dès leur publication dans vos salles par l'équipe de l'académie."
              : "Choisissez une formation ou un pack : ses supports publiés apparaîtront ici après confirmation de votre paiement."}</p>
            <p><a className="btn btn-gold" href={formations.length ? "/mon-espace?vue=salles" : "/choisir"}>
              {formations.length ? "Voir mes salles" : "Choisir mes formations"}</a></p>
          </div>
        )}
        {formations.length > avecSupports.length && avecSupports.length > 0 && (
          <p className="note">Vos autres formations n&apos;ont pas encore de support publié.</p>
        )}
      </section>
    </>
  );
}

function Assistance({ moi, naviguer }: { moi: Moi; naviguer: (id: string) => void }) {
  // Assistance réelle : l'équipe répond dans le chat universel et les
  // discussions des salles. Aucun ticket fictif n'est créé ici.
  const formations = moi.formations ?? [];
  return (
    <>
      <AppTitle title="Assistance"
        body="Écrivez à l'équipe pédagogique de l'académie : elle répond directement dans le chat universel et dans la discussion de vos salles." />
      <div className="dash-grid">
        <section className="panel">
          <h2><Icon name="chat" size={20} /> Chat universel</h2>
          <p className="note">Le canal le plus rapide pour joindre l&apos;équipe
            et la communauté des membres.</p>
          <p><a className="btn btn-navy btn-sm" href="/chat">Ouvrir le chat universel</a></p>
        </section>
        <section className="panel">
          <h2><Icon name="book" size={20} /> Discussion de mes salles</h2>
          <p className="note">{formations.length
            ? `Posez votre question dans la salle de votre formation (${formations.length} salle${formations.length > 1 ? "s" : ""} accessible${formations.length > 1 ? "s" : ""}) : l'équipe y répond directement.`
            : "Après l'achat d'une formation, sa salle ouvre une discussion directe avec l'équipe de l'académie."}</p>
          <p>{formations.length
            ? <button type="button" className="btn btn-navy btn-sm" onClick={() => naviguer("salles")}>Voir mes salles</button>
            : <a className="btn btn-gold btn-sm" href="/choisir">Choisir mes formations</a>}</p>
        </section>
        <section className="panel">
          <h2><Icon name="box" size={20} /> Paiement ou accès</h2>
          <p className="note">Vérifiez d&apos;abord l&apos;état réel de vos
            paiements : seules les confirmations SasPay ouvrent les salles.
            Si un paiement confirmé n&apos;ouvre pas votre salle, signalez-le
            dans le chat universel avec sa référence.</p>
          <p><button type="button" className="btn btn-white btn-sm"
            onClick={() => naviguer("paiements")}>Voir mes paiements</button></p>
        </section>
        <section className="panel">
          <h2><Icon name="spark" size={20} /> Assistant IA</h2>
          <p className="note">L&apos;assistant IA de l&apos;académie (blason en
            bas à droite de l&apos;écran) répond immédiatement à partir de la
            base de connaissances officielle et des contenus publiés, sans
            rien inventer.</p>
        </section>
      </div>
    </>
  );
}

function Parametres({ moi }: { moi: Moi }) {
  return (
    <>
      <AppTitle title="Paramètres" body="Votre compte HICFND ACADEMIA." />
      <section className="panel">
        <dl className="params">
          <div><dt>Nom</dt><dd>{moi.nom || "—"}</dd></div>
          <div><dt>E-mail</dt><dd>{moi.email || "Session par code d'accès"}</dd></div>
          <div><dt>Statut</dt><dd>
            {moi.estAdmin ? "Propriétaire" : moi.vip ? "Membre VIP certifié"
              : moi.certifie ? "Membre certifié" : "Étudiant"}
          </dd></div>
          <div><dt>Formations accessibles</dt><dd>{(moi.formations ?? []).length}</dd></div>
        </dl>
        <p className="note">Pour modifier vos informations, écrivez à
          l&apos;équipe pédagogique depuis la discussion de vos salles ou le
          chat universel.</p>
        <p className="params-links">
          <a href="/conditions"><b>Conditions générales d&apos;utilisation et de vente</b></a>
          {" · "}
          <a href="/confidentialite"><b>Politique de confidentialité</b></a>
        </p>
        <p><button type="button" className="btn btn-white" style={{ width: "auto" }}
          onClick={deconnexion}>Déconnexion</button></p>
      </section>
    </>
  );
}
