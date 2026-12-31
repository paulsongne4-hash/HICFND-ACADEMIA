"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PACKS } from "@/lib/config";
import { AppShell, AppTitle } from "@/components/app-shell";
import { Icon } from "@/components/ui";
import { useMe } from "@/components/me-client";

type Membre = { id: string; nom: string; email?: string; telephone?: string;
  statut: string; certifie: boolean; vip: boolean; formations: number; created_at?: string };
type Commande = { id: string; membre: string; montant: number; statut: string;
  reference?: string; created_at: string;
  selection?: { courses?: string[]; pack?: string | null } | null };
type PackDb = { id: string; slug: string; nom: string; prix: number; vip: boolean };
type CodeAcces = { id: string; cible: string; membre: string; revoque: boolean;
  created_at: string; selection?: { courses?: string[]; pack?: string | null } | null };
type MessageMod = { id: string; salon: string; auteur: string; texte: string; created_at: string };
type SeanceLive = { id: string; titre: string; debut: string; duree_min: number;
  statut: string; slug?: string | null; formation?: string | null };
type Formation = { id: string; slug: string; titre: string; description?: string | null;
  prix_normal: number | null; prix_promo: number; publie: boolean; ordre: number };
type Module = { id: string; course_id?: string; titre: string; epingle: boolean };
type Certificat = { id: string; numero: string; membre: string;
  formation: string; statut: string; created_at: string };
type Journal = { id: string; action: string; detail?: string; created_at: string };

const fmt = (n: number) => n.toLocaleString("fr-FR");

// Administration propriétaire (charte) : sidebar navy + dashboard,
// sections internes sans rechargement de page. Revenus = paiements
// réels confirmés uniquement ; les simulations ne sont jamais comptées.
export function GestionClient() {
  const moi = useMe();
  const [autorise, setAutorise] = useState<boolean | null>(null);
  const [section, setSection] = useState("dashboard");
  const [membres, setMembres] = useState<Membre[]>([]);
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [totalPaye, setTotalPaye] = useState(0);
  const [formations, setFormations] = useState<Formation[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [journal, setJournal] = useState<Journal[]>([]);
  const [certificats, setCertificats] = useState<Certificat[]>([]);
  const [nvTitre, setNvTitre] = useState(""); const [nvSlug, setNvSlug] = useState("");
  const [nvDesc, setNvDesc] = useState("");
  const [nvPrixNormal, setNvPrixNormal] = useState(""); const [nvPrixPromo, setNvPrixPromo] = useState("");
  const [msg, setMsg] = useState("");
  const [codeGenere, setCodeGenere] = useState("");
  const [nom, setNom] = useState(""); const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [sel, setSel] = useState<string[]>([]); const [pack, setPack] = useState("");
  const [contenuFormation, setContenuFormation] = useState("");
  const [contenuTitre, setContenuTitre] = useState("");
  const [contenuTexte, setContenuTexte] = useState("");
  const [epingle, setEpingle] = useState(false);
  const [filtrePaiement, setFiltrePaiement] = useState("tous");
  const [rechercheMembre, setRechercheMembre] = useState("");
  const [packsDb, setPacksDb] = useState<PackDb[]>([]);
  const [packCourses, setPackCourses] = useState<{ pack_id: string; course_id: string }[]>([]);
  const [packsConfig, setPacksConfig] = useState<{ slug: string; nom: string; prix: number }[]>([]);
  const [codes, setCodes] = useState<CodeAcces[]>([]);
  const [messagesMod, setMessagesMod] = useState<MessageMod[]>([]);
  const [messagesErreur, setMessagesErreur] = useState<string | null>(null);
  const [assistantInfo, setAssistantInfo] = useState<{ passages: number; sections: number;
    formationsPubliees: number | null; leconsPubliees: number | null } | null>(null);
  const [parametresInfo, setParametresInfo] = useState<{ signification: string;
    siteUrlConfiguree: boolean } | null>(null);
  const [seancesLive, setSeancesLive] = useState<SeanceLive[]>([]);
  const [liveErreur, setLiveErreur] = useState("");
  const [liveTitre, setLiveTitre] = useState(""); const [liveFormation, setLiveFormation] = useState("");
  const [liveDebut, setLiveDebut] = useState(""); const [liveDuree, setLiveDuree] = useState("60");
  const [packEdition, setPackEdition] = useState<Record<string, { prix: string; courseIds: string[] }>>({});
  const [questionIA, setQuestionIA] = useState(""); const [reponseIA, setReponseIA] = useState("");
  const [edition, setEdition] = useState<Record<string, {
    titre: string; description: string; prixNormal: string; prixPromo: string;
  }>>({});

  const charger = useCallback(async () => {
    const r = await fetch("/api/admin/membres", { cache: "no-store" });
    if (!r.ok) { setAutorise(false); return; }
    setAutorise(true);
    setMembres((await r.json()).membres ?? []);
    const [c, f, j, cert, g, live] = await Promise.all([
      fetch("/api/admin/abonnes-paiements", { cache: "no-store" }).then((x) => x.json()).catch(() => ({})),
      fetch("/api/admin/formations", { cache: "no-store" }).then((x) => x.json()).catch(() => ({})),
      fetch("/api/admin/journal", { cache: "no-store" }).then((x) => x.json()).catch(() => ({})),
      fetch("/api/admin/certificats", { cache: "no-store" }).then((x) => x.json()).catch(() => ({})),
      fetch("/api/admin/gestion", { cache: "no-store" }).then((x) => x.json()).catch(() => ({})),
      fetch("/api/live?toutes=1", { cache: "no-store" })
        .then(async (x) => ({ ok: x.ok, d: await x.json().catch(() => ({})) }))
        .catch(() => ({ ok: false, d: {} as Record<string, unknown> })),
    ]);
    setPacksDb(g.packs ?? []); setPackCourses(g.packCourses ?? []);
    setPacksConfig(g.packsConfig ?? []); setCodes(g.codes ?? []);
    setMessagesMod(g.messages ?? []); setMessagesErreur(g.messagesErreur ?? null);
    setAssistantInfo(g.assistant ?? null); setParametresInfo(g.parametres ?? null);
    if (live.ok) { setSeancesLive((live.d.seances as SeanceLive[]) ?? []); setLiveErreur(""); }
    else {
      setSeancesLive([]);
      setLiveErreur(typeof live.d.error === "string" ? live.d.error
        : "Séances live indisponibles pour le moment.");
    }
    setCertificats(cert.certificats ?? []);
    setCommandes(c.commandes ?? []); setTotalPaye(c.totalPaye ?? 0);
    setFormations(f.formations ?? []); setModules(f.modules ?? []);
    setJournal(j.journal ?? []);
  }, []);
  useEffect(() => {
    if (!moi) return;
    if (!moi.estAdmin) { setAutorise(false); return; }
    charger();
  }, [charger, moi]);

  async function poster(url: string, body: unknown) {
    const r = await fetch(url, { method: "POST",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setMsg(d.error || "Action refusée."); return null; }
    return d;
  }
  // Mises à jour locales après action : aucun rechargement complet,
  // seuls les compteurs concernés bougent.
  async function actionMembre(m: Membre, action: string) {
    if (!(await poster("/api/admin/membres", { id: m.id, action }))) return;
    setMembres((p) => p.map((x) => x.id !== m.id ? x : {
      ...x,
      certifie: action === "certifier" ? true : action === "decertifier" ? false : x.certifie,
      statut: action === "bannir" ? "banni" : action === "debannir" ? "actif" : x.statut,
    }));
    setMsg(action === "certifier" ? `${m.nom} certifié.`
      : action === "decertifier" ? `${m.nom} décertifié.`
      : action === "bannir" ? `${m.nom} banni.` : `${m.nom} débanni.`);
  }
  async function inscrire(e: React.FormEvent) {
    e.preventDefault(); setCodeGenere("");
    const d = await poster("/api/admin/inscrire-personne",
      { nom, email, telephone, courses: sel, pack });
    if (d?.code) {
      setCodeGenere(d.code); setMsg(d.avertissement);
      setNom(""); setEmail(""); setTelephone(""); setSel([]); setPack(""); charger();
    }
  }
  const edDe = (f: Formation) => edition[f.slug] ?? {
    titre: f.titre, description: f.description ?? "",
    prixNormal: f.prix_normal ? String(f.prix_normal) : "",
    prixPromo: String(f.prix_promo),
  };
  async function sauverFormation(f: Formation) {
    const ed = edDe(f);
    const d = await poster("/api/admin/formations", {
      action: "formation", slug: f.slug,
      titre: ed.titre.trim() || f.titre,
      description: ed.description,
      prix_normal: ed.prixNormal ? Number(ed.prixNormal) : null,
      prix_promo: Number(ed.prixPromo),
      ordre: f.ordre, publie: f.publie,
    });
    if (d) {
      setFormations((p) => p.map((x) => x.slug !== f.slug ? x : {
        ...x, titre: ed.titre.trim() || x.titre, description: ed.description,
        prix_normal: ed.prixNormal ? Number(ed.prixNormal) : null,
        prix_promo: Number(ed.prixPromo),
      }));
      setMsg(`Formation « ${ed.titre.trim() || f.titre} » enregistrée.`);
    }
  }
  async function supprimerFormation(f: Formation) {
    if (!window.confirm(`Supprimer définitivement « ${f.titre} », sa salle et ses contenus ? Les inscriptions à cette formation seront retirées.`)) return;
    const d = await poster("/api/admin/formations", { action: "supprimer", slug: f.slug });
    if (d) {
      setFormations((p) => p.filter((x) => x.slug !== f.slug));
      setMsg(`Formation « ${f.titre} » supprimée.`);
    }
  }
  async function ajouterFormation(e: React.FormEvent) {
    e.preventDefault();
    const slug = (nvSlug.trim() || nvTitre.trim()).toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const d = await poster("/api/admin/formations", {
      action: "formation", slug, titre: nvTitre.trim(),
      description: nvDesc.trim(),
      prix_normal: nvPrixNormal ? Number(nvPrixNormal) : null,
      prix_promo: Number(nvPrixPromo), publie: true,
      ordre: formations.length + 1,
    });
    if (d) {
      setMsg(`Formation « ${nvTitre.trim()} » ajoutée et publiée : elle apparaît au catalogue, à la page de choix et sa salle est ouverte.`);
      setNvTitre(""); setNvSlug(""); setNvDesc(""); setNvPrixNormal(""); setNvPrixPromo("");
      charger();
    }
  }
  async function basculerPublie(f: Formation) {
    // La description (et toute édition en cours) part avec la demande :
    // masquer/publier ne perd jamais la description.
    const ed = edDe(f);
    const d = await poster("/api/admin/formations", {
      action: "formation", slug: f.slug,
      titre: ed.titre.trim() || f.titre,
      description: ed.description,
      prix_normal: ed.prixNormal ? Number(ed.prixNormal) : null,
      prix_promo: Number(ed.prixPromo),
      ordre: f.ordre, publie: !f.publie,
    });
    if (d) {
      setFormations((p) => p.map((x) => x.slug !== f.slug ? x : {
        ...x, publie: !x.publie, titre: ed.titre.trim() || x.titre,
        description: ed.description,
        prix_normal: ed.prixNormal ? Number(ed.prixNormal) : null,
        prix_promo: Number(ed.prixPromo),
      }));
      setMsg(f.publie ? `${f.titre} masquée du catalogue.` : `${f.titre} publiée au catalogue.`);
    }
  }
  async function actionCertificat(c: Certificat, action: string) {
    if (!(await poster("/api/admin/certificats", { id: c.id, action }))) return;
    setCertificats((p) => p.map((x) => x.id !== c.id ? x
      : { ...x, statut: action === "revoquer" ? "revoque" : "valide" }));
    setMsg(action === "revoquer" ? `Certificat ${c.numero} révoqué.` : `Certificat ${c.numero} rétabli.`);
  }
  async function publierContenu(e: React.FormEvent) {
    e.preventDefault();
    const d = await poster("/api/admin/formations", {
      action: "contenu", course_id: contenuFormation,
      titre: contenuTitre, contenu: contenuTexte, epingle,
    });
    if (d) { setMsg("Contenu publié dans la salle."); setContenuTitre(""); setContenuTexte(""); charger(); }
  }
  async function regenererCodeAdmin() {
    if (!window.confirm("Régénérer le code administrateur ? L'ancien code cessera immédiatement de fonctionner.")) return;
    const d = await poster("/api/admin/code/generer", {});
    if (d?.code) { setCodeGenere(d.code); setMsg(d.avertissement); }
  }

  async function sauverPack(pack: PackDb) {
    const ed = packEdition[pack.id] ?? {
      prix: String(pack.prix),
      courseIds: packCourses.filter((x) => x.pack_id === pack.id).map((x) => x.course_id),
    };
    const d = await poster("/api/admin/gestion",
      { action: "pack", id: pack.id, prix: Number(ed.prix), courseIds: ed.courseIds });
    if (d) {
      setPacksDb((p) => p.map((x) => x.id === pack.id ? { ...x, prix: Number(ed.prix) } : x));
      if (!pack.vip) {
        setPackCourses((p) => [...p.filter((x) => x.pack_id !== pack.id),
          ...ed.courseIds.map((course_id) => ({ pack_id: pack.id, course_id }))]);
      }
      setMsg(`${pack.nom} enregistré (prix en base et composition).`);
    }
  }
  async function revoquerCode(c: CodeAcces) {
    if (!window.confirm(`Révoquer le code d'accès de ${c.membre} ? Il ne pourra plus se connecter avec ce code.`)) return;
    if (!(await poster("/api/admin/gestion", { action: "revoquer-code", id: c.id }))) return;
    setCodes((p) => p.map((x) => x.id === c.id ? { ...x, revoque: true } : x));
    setMsg(`Code d'accès de ${c.membre} révoqué.`);
  }
  async function supprimerMessage(m: MessageMod) {
    if (!window.confirm(`Supprimer définitivement ce message de ${m.auteur} ?`)) return;
    if (!(await poster("/api/admin/gestion", { action: "supprimer-message", id: m.id }))) return;
    setMessagesMod((p) => p.filter((x) => x.id !== m.id));
    setMsg("Message supprimé du chat.");
  }
  async function programmerLive(e: React.FormEvent) {
    e.preventDefault();
    const d = await poster("/api/live", {
      action: "programmer", course_id: liveFormation, titre: liveTitre.trim(),
      debut: liveDebut ? new Date(liveDebut).toISOString() : "",
      duree_min: Number(liveDuree),
    });
    if (d) { setMsg("Séance live programmée : les élèves autorisés la voient dans leur espace."); setLiveTitre(""); setLiveDebut(""); charger(); }
  }
  async function actionLive(x: SeanceLive, action: string) {
    const d = await poster("/api/live", { action, id: x.id });
    if (d) {
      setMsg(action === "lancer" ? `« ${x.titre} » est en direct dans sa salle.`
        : action === "terminer" ? `« ${x.titre} » terminée.` : `« ${x.titre} » annulée.`);
      charger();
    }
  }
  async function testerAssistant(e: React.FormEvent) {
    e.preventDefault(); setReponseIA("…");
    try {
      const r = await fetch("/api/assistant", { method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: questionIA }) });
      const d = await r.json().catch(() => ({}));
      setReponseIA(d.reponse || d.error || "Aucune réponse.");
    } catch { setReponseIA("Assistant injoignable pour le moment."); }
  }

  const stats = useMemo(() => {
    const payees = commandes.filter((c) => c.statut === "paid");
    return {
      inscrits: membres.length,
      vip: membres.filter((m) => m.vip).length,
      certifies: membres.filter((m) => m.certifie).length,
      bannis: membres.filter((m) => m.statut === "banni").length,
      formations: formations.length,
      publiees: formations.filter((f) => f.publie).length,
      certificats: certificats.filter((c) => c.statut === "valide").length,
      payeurs: new Set(payees.map((c) => c.membre)).size,
      enAttente: commandes.filter((c) => c.statut === "pending").length,
      refuses: commandes.filter((c) => c.statut === "failed" || c.statut === "cancelled").length,
    };
  }, [membres, commandes, formations, certificats]);

  const commandesFiltrees = commandes.filter((c) =>
    filtrePaiement === "tous" ? true
    : filtrePaiement === "paid" ? c.statut === "paid"
    : filtrePaiement === "pending" ? c.statut === "pending"
    : c.statut === "failed" || c.statut === "cancelled");
  const membresFiltres = membres.filter((m) =>
    `${m.nom} ${m.email ?? ""} ${m.telephone ?? ""}`.toLowerCase()
      .includes(rechercheMembre.trim().toLowerCase()));
  // Pastilles de l'artefact, compteurs réels uniquement : demandes =
  // paiements en attente de confirmation, inscrire = codes actifs.
  const badges = {
    demandes: commandes.filter((c) => c.statut === "pending").length,
    inscrire: codes.filter((c) => !c.revoque).length,
  };
  const libelleSelection = (sel?: { courses?: string[]; pack?: string | null } | null) => {
    if (!sel) return "—";
    const morceaux: string[] = [];
    if (sel.pack) morceaux.push(PACKS.find((p) => p.slug === sel.pack)?.nom ?? sel.pack);
    (sel.courses ?? []).forEach((slug) =>
      morceaux.push(formations.find((f) => f.slug === slug)?.titre ?? slug));
    return morceaux.length ? morceaux.join(", ") : "—";
  };
  const libelleStatut = (s: string) => s === "paid" ? "Réel validé"
    : s === "pending" ? "Réel en attente"
    : s === "failed" ? "Refusé" : s === "cancelled" ? "Annulé" : s;

  if (autorise === null) {
    return (
      <AppShell variant="admin" active={section} onNavigate={setSection} badges={badges}>
        <section className="panel"><p className="note">Vérification…</p></section>
      </AppShell>
    );
  }
  if (!autorise) {
    return (
      <div className="app-guest">
        <AppTitle title="Gestion de l'académie"
          body="Connectez-vous avec le compte du propriétaire pour retrouver vos formations et vos salles." />
        <p className="app-guest-ctas">
          <a className="btn btn-navy" href="/connexion">Se connecter</a>
        </p>
      </div>
    );
  }
  return (
    <AppShell variant="admin" active={section} onNavigate={setSection} badges={badges}>
      <AppTitle title="Gestion de l'académie"
        body="Demandes d'inscription, utilisateurs, paiements réels, formations, packs, séances live, modération et journal." />
      {msg && <p className="auth-msg" role="status">{msg}</p>}
      {codeGenere && (
        <section className="panel"><h2>Code à envoyer (affiché une seule fois)</h2>
          <p className="code-once">{codeGenere}</p></section>
      )}

      {section === "dashboard" && (
        <>
          <div className="stats">
            <div className="stat"><Icon name="users" size={24} /><b>{stats.inscrits}</b><span>Utilisateurs</span></div>
            <div className="stat"><Icon name="book" size={24} /><b>{stats.formations}</b>
              <span>Formations ({stats.publiees} publiées)</span></div>
            <div className="stat"><Icon name="award" size={24} /><b>{stats.certificats}</b><span>Certificats délivrés</span></div>
            <div className="stat"><Icon name="cart" size={24} /><b>{fmt(totalPaye)} FCFA</b>
              <span>Revenus réels validés</span></div>
          </div>
          <section className="panel">
            <h2>Chiffres réels de l&apos;académie</h2>
            <dl className="params">
              <div><dt>Membres VIP certifiés</dt><dd>{stats.vip}</dd></div>
              <div><dt>Membres certifiés par vous</dt><dd>{stats.certifies}</dd></div>
              <div><dt>Membres bannis</dt><dd>{stats.bannis}</dd></div>
              <div><dt>Payeurs réels validés</dt><dd>{stats.payeurs}</dd></div>
              <div><dt>Total réellement encaissé et validé</dt><dd>{fmt(totalPaye)} FCFA</dd></div>
              <div><dt>Simulations non encaissées</dt><dd>0 FCFA — jamais comptées dans les revenus</dd></div>
              <div><dt>Paiements réels en attente de validation</dt><dd>{stats.enAttente}</dd></div>
              <div><dt>Paiements refusés / annulés</dt><dd>{stats.refuses}</dd></div>
              <div><dt>Certificats délivrés (valides)</dt><dd>{stats.certificats}</dd></div>
              <div><dt>Demandes d&apos;inscription en attente de confirmation</dt><dd>{badges.demandes}</dd></div>
              <div><dt>Codes d&apos;accès actifs (non révoqués)</dt><dd>{badges.inscrire}</dd></div>
              <div><dt>Séances live programmées ou en direct</dt><dd>{seancesLive.length}</dd></div>
            </dl>
            <p className="note">Aucun chiffre de test n&apos;entre dans ces
              compteurs : seuls les paiements SasPay confirmés côté serveur
              comptent comme revenus.</p>
          </section>
          <div className="dash-grid">
            <section className="panel">
              <div className="panel-head"><h2>Utilisateurs récents</h2>
                <button type="button" className="text-link" onClick={() => setSection("utilisateurs")}>Tout voir</button></div>
              {membres.slice(0, 5).map((m) => (
                <p key={m.id} className="dash-line"><b>{m.nom}</b>
                  <span>{m.vip ? "VIP" : m.certifie ? "Certifié" : "Étudiant"} · {m.formations} formation{m.formations > 1 ? "s" : ""}</span></p>
              ))}
              {!membres.length && <p className="note">Aucun utilisateur pour le moment.</p>}
            </section>
            <section className="panel">
              <div className="panel-head"><h2>Paiements récents</h2>
                <button type="button" className="text-link" onClick={() => setSection("paiements")}>Tout voir</button></div>
              {commandes.slice(0, 5).map((c) => (
                <p key={c.id} className="dash-line"><b>{c.membre}</b>
                  <span>{fmt(c.montant)} FCFA · {libelleStatut(c.statut)}</span></p>
              ))}
              {!commandes.length && <p className="note">Aucun paiement enregistré pour le moment.</p>}
            </section>
          </div>
        </>
      )}

      {section === "utilisateurs" && (
        <section className="panel">
          <h2>Utilisateurs ({membres.length})</h2>
          <label>Rechercher un utilisateur</label>
          <input value={rechercheMembre} onChange={(e) => setRechercheMembre(e.target.value)}
            placeholder="Nom, e-mail ou téléphone…" />
          <div className="table-wrap"><table className="admin-table">
            <thead><tr><th>Nom</th><th>Contact</th><th>Formations</th><th>Statut</th><th>Actions</th></tr></thead>
            <tbody>{membresFiltres.map((m) => (
              <tr key={m.id}>
                <td data-label="Nom">{m.nom}{m.vip ? " · VIP" : ""}{m.certifie ? " · certifié" : ""}</td>
                <td data-label="Contact">{m.email ?? ""}{m.telephone ? ` · ${m.telephone}` : ""}</td>
                <td data-label="Formations">{m.formations}</td>
                <td data-label="Statut">{m.statut}</td>
                <td data-label="Actions" className="admin-actions">
                  <button type="button" onClick={() => actionMembre(m, m.certifie ? "decertifier" : "certifier")}>
                    {m.certifie ? "Décertifier" : "Certifier"}</button>
                  <button type="button" onClick={() => actionMembre(m, m.statut === "banni" ? "debannir" : "bannir")}>
                    {m.statut === "banni" ? "Débannir" : "Bannir"}</button>
                </td>
              </tr>))}</tbody>
          </table></div>
          {!membresFiltres.length && <p className="note">Aucun utilisateur ne correspond.</p>}
        </section>
      )}

      {section === "demandes" && (
        <section className="panel">
          <h2>Demandes d&apos;inscription ({badges.demandes} en attente)</h2>
          <p className="note">Une demande = une commande créée au choix des
            formations, en attente de confirmation SasPay côté serveur.
            L&apos;activation est automatique après paiement réel confirmé :
            aucune validation manuelle ne simule un paiement.</p>
          {commandes.filter((c) => c.statut === "pending").length ? (
            <div className="table-wrap"><table className="admin-table">
              <thead><tr><th>Membre</th><th>Formule / formations</th><th>Montant</th><th>Référence</th><th>Date</th></tr></thead>
              <tbody>{commandes.filter((c) => c.statut === "pending").map((c) => (
                <tr key={c.id}>
                  <td data-label="Membre">{c.membre}</td>
                  <td data-label="Formule">{libelleSelection(c.selection)}</td>
                  <td data-label="Montant">{fmt(c.montant)} FCFA</td>
                  <td data-label="Référence">{c.reference ?? "—"}</td>
                  <td data-label="Date">{new Date(c.created_at).toLocaleDateString("fr-FR")}</td>
                </tr>))}</tbody>
            </table></div>
          ) : <p className="note">Aucune demande d&apos;inscription en attente pour le moment.</p>}
          <p className="note">Historique complet dans l&apos;onglet Paiements ·
            inscription directe par code dans « Inscrire une personne ».</p>
          <p><button type="button" className="btn btn-white btn-sm"
            onClick={() => setSection("paiements")}>Voir les paiements</button>{" "}
            <button type="button" className="btn btn-white btn-sm"
            onClick={() => setSection("inscrire")}>Inscrire une personne</button></p>
        </section>
      )}

      {section === "paiements" && (
        <section className="panel">
          <h2>Payeurs et paiements</h2>
          <p className="note">Revenus réels validés : <b>{fmt(totalPaye)} FCFA</b>
            (argent confirmé par SasPay). Simulations : <b>0 FCFA</b>, jamais
            comptées dans les revenus.</p>
          <div className="detail-tabs" role="tablist" aria-label="Filtrer les paiements">
            {([
              ["tous", `Tous (${commandes.length})`],
              ["paid", `Réels validés (${commandes.filter((c) => c.statut === "paid").length})`],
              ["pending", `Réels en attente (${stats.enAttente})`],
              ["refuses", `Refusés / annulés (${stats.refuses})`],
            ] as const).map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={filtrePaiement === id}
                className={"tab-btn" + (filtrePaiement === id ? " on" : "")}
                onClick={() => setFiltrePaiement(id)}>{label}</button>
            ))}
          </div>
          <div className="table-wrap"><table className="admin-table">
            <thead><tr><th>Membre</th><th>Montant</th><th>Statut</th><th>Référence</th><th>Date</th></tr></thead>
            <tbody>{commandesFiltrees.map((c) => (
              <tr key={c.id}>
                <td data-label="Membre">{c.membre}</td>
                <td data-label="Montant">{fmt(c.montant)} FCFA</td>
                <td data-label="Statut">{libelleStatut(c.statut)}</td>
                <td data-label="Référence">{c.reference ?? "—"}</td>
                <td data-label="Date">{new Date(c.created_at).toLocaleDateString("fr-FR")}</td>
              </tr>))}</tbody>
          </table></div>
          {!commandesFiltrees.length && <p className="note">Aucun paiement dans cette catégorie.</p>}
        </section>
      )}

      {section === "inscrire" && (
        <section className="panel">
          <h2>Inscrire directement une personne</h2>
          <p className="note">La sélection incluse est déjà réglée ; la personne se
            connectera avec le code généré, le code seul suffit.</p>
          <form onSubmit={inscrire}>
            <label>Nom complet</label>
            <input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Nom et prénom" />
            <label>E-mail (optionnel)</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" />
            <label>Téléphone WhatsApp (optionnel)</label>
            <input type="tel" value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder="+228 …" />
            <label>Pack inclus</label>
            <select value={pack} onChange={(e) => setPack(e.target.value)}>
              <option value="">Aucun pack, formations à la carte ci-dessous</option>
              {PACKS.map((p) => <option key={p.slug} value={p.slug}>{p.nom} — {fmt(p.prix)} FCFA</option>)}
            </select>
            <label>Formations incluses</label>
            {formations.map((f) => (
              <label key={f.slug} className="check-row">
                <input type="checkbox" checked={sel.includes(f.slug)}
                  onChange={() => setSel((p) => p.includes(f.slug)
                    ? p.filter((s) => s !== f.slug) : [...p, f.slug])} />
                <span>{f.titre}</span>
              </label>
            ))}
            <button className="btn btn-navy" type="submit">Inscrire et générer le code d&apos;accès</button>
          </form>
          <h3 style={{ marginTop: 28 }}>Codes d&apos;accès émis ({codes.length})</h3>
          <p className="note">{badges.inscrire} code{badges.inscrire > 1 ? "s" : ""} actif{badges.inscrire > 1 ? "s" : ""}
            {" "}(non révoqué{badges.inscrire > 1 ? "s" : ""}). Le code lui-même n&apos;est
            jamais réaffiché : seul son empreinte est conservée en base.</p>
          {codes.length ? (
            <div className="table-wrap"><table className="admin-table">
              <thead><tr><th>Personne</th><th>Sélection incluse</th><th>Statut</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>{codes.map((c) => (
                <tr key={c.id}>
                  <td data-label="Personne">{c.membre}</td>
                  <td data-label="Sélection">{libelleSelection(c.selection)}</td>
                  <td data-label="Statut">{c.revoque ? "Révoqué" : "Actif"}</td>
                  <td data-label="Date">{new Date(c.created_at).toLocaleDateString("fr-FR")}</td>
                  <td data-label="Actions" className="admin-actions">
                    {!c.revoque && (
                      <button type="button" onClick={() => revoquerCode(c)}>Révoquer le code</button>
                    )}
                  </td>
                </tr>))}</tbody>
            </table></div>
          ) : <p className="note">Aucun code d&apos;accès émis pour le moment.</p>}
        </section>
      )}

      {section === "formations" && (
        <section className="panel">
          <h2>Formations et prix</h2>
          <p className="note">Ajoutez une nouvelle formation : elle apparaît
            immédiatement au catalogue, à la page de choix/paiement et sa salle
            s&apos;ouvre. Les membres VIP y accèdent gratuitement.</p>
          <form onSubmit={ajouterFormation}>
            <label>Titre de la nouvelle formation</label>
            <input value={nvTitre} onChange={(e) => setNvTitre(e.target.value)}
              placeholder="Ex. Montage vidéo avec Premiere Pro" required />
            <label>Description</label>
            <textarea rows={4} value={nvDesc} onChange={(e) => setNvDesc(e.target.value)}
              placeholder="Description complète affichée au catalogue et sur la page détail…" />
            <label>Identifiant URL (optionnel, généré depuis le titre)</label>
            <input value={nvSlug} onChange={(e) => setNvSlug(e.target.value)}
              placeholder="ex. premiere-pro" />
            <div className="form-grid">
              <div>
                <label>Prix normal FCFA (optionnel, barré)</label>
                <input inputMode="numeric" value={nvPrixNormal}
                  onChange={(e) => setNvPrixNormal(e.target.value)} placeholder="Ex. 20000" />
              </div>
              <div>
                <label>Prix promo FCFA</label>
                <input inputMode="numeric" value={nvPrixPromo}
                  onChange={(e) => setNvPrixPromo(e.target.value)} placeholder="Ex. 15000" required />
              </div>
            </div>
            <button className="btn btn-gold" type="submit">Ajouter et publier la formation</button>
          </form>
          <h3 style={{ marginTop: 28 }}>Catalogue actuel</h3>
          {formations.map((f) => {
            const ed = edDe(f);
            const maj = (patch: Partial<typeof ed>) =>
              setEdition((p) => ({ ...p, [f.slug]: { ...ed, ...patch } }));
            return (
              <div key={f.slug} className="admin-course">
                <div className="admin-course-head">
                  <b>{f.titre}</b>
                  <span className={"chip" + (f.publie ? " chip-ok" : "")}>
                    {f.publie ? "Publiée" : "Masquée"}
                  </span>
                </div>
                <label>Titre</label>
                <input aria-label={`Titre ${f.titre}`} value={ed.titre}
                  onChange={(e) => maj({ titre: e.target.value })} />
                <label>Description</label>
                <textarea rows={4} aria-label={`Description ${f.titre}`}
                  placeholder="Description complète (jamais tronquée)"
                  value={ed.description}
                  onChange={(e) => maj({ description: e.target.value })} />
                <div className="form-grid">
                  <div>
                    <label>Prix normal FCFA (barré)</label>
                    <input inputMode="numeric" aria-label={`Prix normal ${f.titre}`}
                      value={ed.prixNormal}
                      onChange={(e) => maj({ prixNormal: e.target.value })} />
                  </div>
                  <div>
                    <label>Prix promo FCFA</label>
                    <input inputMode="numeric" aria-label={`Prix promo ${f.titre}`}
                      value={ed.prixPromo}
                      onChange={(e) => maj({ prixPromo: e.target.value })} />
                  </div>
                </div>
                <div className="admin-course-actions">
                  <button type="button" className="btn btn-navy btn-sm"
                    onClick={() => sauverFormation(f)}>Enregistrer</button>
                  <button type="button" className="btn btn-white btn-sm"
                    onClick={() => basculerPublie(f)}>{f.publie ? "Masquer" : "Publier"}</button>
                  <a className="btn btn-white btn-sm" href={`/formations/${f.slug}`}>Voir le détail</a>
                  <a className="btn btn-white btn-sm" href={`/salles/${f.slug}`}>Entrer dans la salle</a>
                  <button type="button" className="btn btn-white btn-sm"
                    onClick={() => supprimerFormation(f)}>Supprimer</button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {section === "formations" && (
        <section className="panel">
          <h2>Publier dans une salle</h2>
          <form onSubmit={publierContenu}>
            <label>Formation (salle)</label>
            <select value={contenuFormation} onChange={(e) => setContenuFormation(e.target.value)} required>
              <option value="">Choisir la salle…</option>
              {formations.map((f) => <option key={f.id} value={f.id}>Salle {f.titre}</option>)}
            </select>
            <label>Titre du contenu</label>
            <input value={contenuTitre} onChange={(e) => setContenuTitre(e.target.value)} placeholder="Titre de la leçon ou de l'annonce" />
            <label>Contenu</label>
            <textarea rows={5} value={contenuTexte} onChange={(e) => setContenuTexte(e.target.value)} />
            <label className="check-row">
              <input type="checkbox" checked={epingle} onChange={(e) => setEpingle(e.target.checked)} />
              <span>Épingler à la une dans la salle</span>
            </label>
            <button className="btn btn-navy" type="submit">Publier dans la salle</button>
          </form>
          {modules.length > 0 && <ul className="room-list">
            {modules.map((m) => (
              <li key={m.id}>{m.titre}{m.epingle ? " · épinglé" : ""}
                <button type="button" className="mini-btn"
                  onClick={async () => {
                    if (await poster("/api/admin/formations",
                      { action: "epingler", id: m.id, epingle: !m.epingle })) {
                      setModules((p) => p.map((x) => x.id === m.id ? { ...x, epingle: !x.epingle } : x));
                    }
                  }}>{m.epingle ? "Désépingler" : "Épingler"}</button>
              </li>))}
          </ul>}
        </section>
      )}

      {section === "certificats" && (
        <section className="panel">
          <h2>Certificats émis ({certificats.length})</h2>
          {certificats.length ? (
            <div className="table-wrap"><table className="admin-table">
              <thead><tr><th>Numéro</th><th>Membre</th><th>Formation</th><th>Statut</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>{certificats.map((c) => (
                <tr key={c.id}>
                  <td data-label="Numéro">{c.numero}</td>
                  <td data-label="Membre">{c.membre}</td>
                  <td data-label="Formation">{c.formation}</td>
                  <td data-label="Statut">{c.statut === "valide" ? "Valide" : "Révoqué"}</td>
                  <td data-label="Date">{new Date(c.created_at).toLocaleDateString("fr-FR")}</td>
                  <td data-label="Actions" className="admin-actions">
                    <button type="button"
                      onClick={() => actionCertificat(c, c.statut === "valide" ? "revoquer" : "retablir")}>
                      {c.statut === "valide" ? "Révoquer" : "Rétablir"}</button>
                  </td>
                </tr>))}</tbody>
            </table></div>
          ) : <p className="note">Aucun certificat émis pour le moment.</p>}
          <p className="note"><a href="/chat"><b>Ouvrir le chat universel</b></a> ·
            {" "}<a href="/mon-espace"><b>Mon espace (toutes les salles)</b></a></p>
        </section>
      )}

      {section === "packs" && (
        <section className="panel">
          <h2>Packs de l&apos;académie</h2>
          <p className="note">Packs lus en base. La composition enregistrée ici
            ouvre réellement les salles incluses. Le prix encaissé au
            paiement SasPay reste celui configuré
            ({packsConfig.map((p) => `${p.nom} ${fmt(p.prix)} FCFA`).join(" · ")}) :
            modifier le prix en base ne change pas encore le prix encaissé.</p>
          {packsDb.length ? packsDb.map((pack) => {
            const ed = packEdition[pack.id] ?? {
              prix: String(pack.prix),
              courseIds: packCourses.filter((x) => x.pack_id === pack.id).map((x) => x.course_id),
            };
            const maj = (patch: Partial<typeof ed>) =>
              setPackEdition((p) => ({ ...p, [pack.id]: { ...ed, ...patch } }));
            return (
              <div key={pack.id} className="admin-course">
                <div className="admin-course-head">
                  <b>{pack.nom}</b>
                  <span className="chip">{pack.vip
                    ? "VIP — toutes les formations, actuelles et futures"
                    : `${ed.courseIds.length} formation${ed.courseIds.length > 1 ? "s" : ""} incluse${ed.courseIds.length > 1 ? "s" : ""}`}</span>
                </div>
                <label>Prix en base (FCFA)</label>
                <input inputMode="numeric" aria-label={`Prix ${pack.nom}`} value={ed.prix}
                  onChange={(e) => maj({ prix: e.target.value })} />
                {!pack.vip && (
                  <>
                    <label>Composition du pack (formations incluses)</label>
                    {formations.map((f) => (
                      <label key={f.id} className="check-row">
                        <input type="checkbox" checked={ed.courseIds.includes(f.id)}
                          onChange={() => maj({ courseIds: ed.courseIds.includes(f.id)
                            ? ed.courseIds.filter((x) => x !== f.id)
                            : [...ed.courseIds, f.id] })} />
                        <span>{f.titre}{f.publie ? "" : " (masquée)"}</span>
                      </label>
                    ))}
                  </>
                )}
                <div className="admin-course-actions">
                  <button type="button" className="btn btn-navy btn-sm"
                    onClick={() => sauverPack(pack)}>Enregistrer le pack</button>
                </div>
              </div>
            );
          }) : (
            <p className="note">Aucun pack en base pour le moment. Les packs
              vendus restent {packsConfig.map((p) => `${p.nom} (${fmt(p.prix)} FCFA)`).join(" et ")}.</p>
          )}
        </section>
      )}

      {section === "seances-live" && (
        <>
          <section className="panel">
            <h2>Organiser une séance live dans une salle</h2>
            <p className="note">Le live se déroule directement dans le site,
              dans la salle de la formation — aucun lien externe. Seuls les
              élèves autorisés de la formation y accèdent.</p>
            <form onSubmit={programmerLive}>
              <label>Formation (salle)</label>
              <select value={liveFormation} onChange={(e) => setLiveFormation(e.target.value)} required>
                <option value="">Choisir la salle…</option>
                {formations.map((f) => <option key={f.id} value={f.id}>Salle {f.titre}</option>)}
              </select>
              <label>Titre de la séance</label>
              <input value={liveTitre} onChange={(e) => setLiveTitre(e.target.value)}
                placeholder="Ex. Cours en direct — questions et exercices" required />
              <div className="form-grid">
                <div>
                  <label>Date et heure de début</label>
                  <input type="datetime-local" value={liveDebut}
                    onChange={(e) => setLiveDebut(e.target.value)} required />
                </div>
                <div>
                  <label>Durée (minutes)</label>
                  <input inputMode="numeric" value={liveDuree}
                    onChange={(e) => setLiveDuree(e.target.value)} required />
                </div>
              </div>
              <button className="btn btn-gold" type="submit">Programmer la séance</button>
            </form>
          </section>
          <section className="panel">
            <h2>Toutes les séances live ({seancesLive.length})</h2>
            {liveErreur && <p className="note">{liveErreur}</p>}
            {seancesLive.length ? (
              <div className="table-wrap"><table className="admin-table">
                <thead><tr><th>Séance</th><th>Formation</th><th>Début</th><th>Statut</th><th>Actions</th></tr></thead>
                <tbody>{seancesLive.map((x) => (
                  <tr key={x.id}>
                    <td data-label="Séance">{x.titre}</td>
                    <td data-label="Formation">{x.formation ?? "—"}</td>
                    <td data-label="Début">{new Date(x.debut).toLocaleString("fr-FR", { timeZone: "Africa/Lome" })} · {x.duree_min} min</td>
                    <td data-label="Statut">{x.statut === "en_direct" ? "🔴 En direct" : "Programmée"}</td>
                    <td data-label="Actions" className="admin-actions">
                      {x.statut === "programme" && (
                        <button type="button" onClick={() => actionLive(x, "lancer")}>Lancer le direct</button>
                      )}
                      {x.statut === "en_direct" && (
                        <button type="button" onClick={() => actionLive(x, "terminer")}>Terminer</button>
                      )}
                      {x.statut === "programme" && (
                        <button type="button" onClick={() => actionLive(x, "annuler")}>Annuler</button>
                      )}
                      {x.slug && <a href={`/salles/${x.slug}`}>Ouvrir la salle</a>}
                    </td>
                  </tr>))}</tbody>
              </table></div>
            ) : !liveErreur && <p className="note">Aucune séance live programmée pour le moment.</p>}
          </section>
        </>
      )}

      {section === "moderation" && (
        <section className="panel">
          <h2>Modération</h2>
          <p className="note">Aucune table de signalements n&apos;existe encore
            en production : aucun signalement n&apos;est inventé ici. Actions
            réelles disponibles : supprimer un message du chat ci-dessous,
            certifier ou bannir un utilisateur dans l&apos;onglet Utilisateurs
            ({stats.bannis} membre{stats.bannis > 1 ? "s" : ""} banni{stats.bannis > 1 ? "s" : ""} actuellement).</p>
          <p><button type="button" className="btn btn-white btn-sm"
            onClick={() => setSection("utilisateurs")}>Ouvrir les utilisateurs</button>{" "}
            <a className="btn btn-white btn-sm" href="/chat">Ouvrir le chat universel</a></p>
          <h3 style={{ marginTop: 24 }}>Messages récents du chat ({messagesMod.length})</h3>
          {messagesErreur
            ? <p className="note">Messages indisponibles : la table du chat
                n&apos;est pas encore appliquée en base ({messagesErreur}).</p>
            : messagesMod.length ? (
              <div className="table-wrap"><table className="admin-table">
                <thead><tr><th>Auteur</th><th>Message</th><th>Salon</th><th>Date</th><th>Actions</th></tr></thead>
                <tbody>{messagesMod.map((m) => (
                  <tr key={m.id}>
                    <td data-label="Auteur">{m.auteur}</td>
                    <td data-label="Message">{m.texte}</td>
                    <td data-label="Salon">{m.salon}</td>
                    <td data-label="Date">{new Date(m.created_at).toLocaleString("fr-FR")}</td>
                    <td data-label="Actions" className="admin-actions">
                      <button type="button" onClick={() => supprimerMessage(m)}>Supprimer</button>
                    </td>
                  </tr>))}</tbody>
              </table></div>
            ) : <p className="note">Aucun message dans le chat pour le moment.</p>}
        </section>
      )}

      {section === "parametres" && (
        <section className="panel">
          <h2>Paramètres</h2>
          <p className="note">Lecture sûre des réglages réels. Aucune table de
            réglages du site n&apos;existe en production : rien n&apos;est
            enregistré fictivement ici. Les réglages modifiables vivent dans
            Formations (titres, prix, publication) et Packs (composition).</p>
          <dl className="params">
            <div><dt>Signification officielle</dt>
              <dd>HICFND : {parametresInfo?.signification ?? "Haute Institut de Commerce, de Formation Numérique et Digital"}</dd></div>
            <div><dt>Formations au catalogue</dt>
              <dd>{stats.formations} ({stats.publiees} publiées)</dd></div>
            <div><dt>Packs vendus (prix encaissés)</dt>
              <dd>{packsConfig.map((p) => `${p.nom} ${fmt(p.prix)} FCFA`).join(" · ") || "—"}</dd></div>
            <div><dt>Adresse officielle du site</dt>
              <dd>{parametresInfo?.siteUrlConfiguree
                ? "Configurée côté serveur"
                : "Non configurée (domaine personnel à brancher)"}</dd></div>
            <div><dt>Administration</dt>
              <dd>Propriétaire seul, invisible publiquement</dd></div>
            <div><dt>Paiement</dt>
              <dd>SasPay — salles ouvertes uniquement après confirmation serveur</dd></div>
          </dl>
          <p><button type="button" className="btn btn-white btn-sm"
            onClick={() => setSection("formations")}>Modifier les formations</button>{" "}
            <button type="button" className="btn btn-white btn-sm"
            onClick={() => setSection("packs")}>Modifier les packs</button>{" "}
            <button type="button" className="btn btn-white btn-sm"
            onClick={() => setSection("journal")}>Sécurité &amp; journal</button></p>
        </section>
      )}

      {section === "assistant-ia" && (
        <section className="panel">
          <h2>Assistant IA</h2>
          <p className="note">L&apos;assistant répond uniquement à partir de la
            base de connaissances officielle HICFND (Volume 1, fournie par le
            propriétaire) et des contenus publiés — formations et leçons des
            salles. Il n&apos;invente rien au-delà et oriente vers
            l&apos;administration si l&apos;information n&apos;y figure pas.</p>
          <dl className="params">
            <div><dt>Passages de la base officielle</dt><dd>{assistantInfo?.passages ?? "—"}</dd></div>
            <div><dt>Sections de la base</dt><dd>{assistantInfo?.sections ?? "—"}</dd></div>
            <div><dt>Formations publiées connues de l&apos;assistant</dt>
              <dd>{assistantInfo?.formationsPubliees ?? "indisponible"}</dd></div>
            <div><dt>Leçons publiées connues de l&apos;assistant</dt>
              <dd>{assistantInfo?.leconsPubliees ?? "indisponible"}</dd></div>
          </dl>
          <p className="note">Pour enrichir l&apos;assistant, publiez du contenu
            dans les salles (onglet Formations) : il en tient compte
            automatiquement. La base officielle Volume 1 se met à jour par
            un nouveau volume fourni par le propriétaire.</p>
          <h3 style={{ marginTop: 24 }}>Tester l&apos;assistant</h3>
          <form onSubmit={testerAssistant}>
            <label>Question de test</label>
            <input value={questionIA} onChange={(e) => setQuestionIA(e.target.value)}
              placeholder="Ex. Combien coûte le Pack intégral ?" required />
            <button className="btn btn-navy" type="submit">Poser la question</button>
          </form>
          {reponseIA && <p className="note" role="status" style={{ whiteSpace: "pre-line" }}>{reponseIA}</p>}
        </section>
      )}

      {section === "journal" && (
        <>
          <section className="panel">
            <h2>Sécurité</h2>
            <p className="note">Le code administrateur secret ouvre la gestion sans
              e-mail. Le régénérer invalide immédiatement l&apos;ancien.
              L&apos;administration reste invisible publiquement et réservée au
              propriétaire seul.</p>
            <button type="button" className="btn btn-gold" style={{ width: "auto" }}
              onClick={regenererCodeAdmin}>Régénérer mon code administrateur</button>
          </section>
          <section className="panel">
            <h2>Journal</h2>
            <ul className="room-list">
              {journal.map((j) => (
                <li key={j.id}>{new Date(j.created_at).toLocaleString("fr-FR")} — {j.action}
                  {j.detail ? ` · ${j.detail}` : ""}</li>))}
            </ul>
            {!journal.length && <p className="note">Journal vide pour le moment.</p>}
          </section>
        </>
      )}
    </AppShell>
  );
}
