"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PACKS } from "@/lib/config";
import { AppShell, AppTitle } from "@/components/app-shell";
import { Icon } from "@/components/ui";
import { useMe } from "@/components/me-client";

type Membre = { id: string; nom: string; email?: string; telephone?: string;
  statut: string; certifie: boolean; vip: boolean; formations: number; created_at?: string };
type Commande = { id: string; membre: string; montant: number; statut: string;
  reference?: string; created_at: string };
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
  const [edition, setEdition] = useState<Record<string, {
    titre: string; description: string; prixNormal: string; prixPromo: string;
  }>>({});

  const charger = useCallback(async () => {
    const r = await fetch("/api/admin/membres", { cache: "no-store" });
    if (!r.ok) { setAutorise(false); return; }
    setAutorise(true);
    setMembres((await r.json()).membres ?? []);
    const [c, f, j, cert] = await Promise.all([
      fetch("/api/admin/abonnes-paiements", { cache: "no-store" }).then((x) => x.json()).catch(() => ({})),
      fetch("/api/admin/formations", { cache: "no-store" }).then((x) => x.json()).catch(() => ({})),
      fetch("/api/admin/journal", { cache: "no-store" }).then((x) => x.json()).catch(() => ({})),
      fetch("/api/admin/certificats", { cache: "no-store" }).then((x) => x.json()).catch(() => ({})),
    ]);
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
  const libelleStatut = (s: string) => s === "paid" ? "Réel validé"
    : s === "pending" ? "Réel en attente"
    : s === "failed" ? "Refusé" : s === "cancelled" ? "Annulé" : s;

  if (autorise === null) {
    return (
      <AppShell variant="admin" active={section} onNavigate={setSection}>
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
    <AppShell variant="admin" active={section} onNavigate={setSection}>
      <AppTitle title="Gestion de l'académie"
        body="Inscrits, inscriptions directes, paiements réels, formations, salles et journal." />
      {msg && <p className="auth-msg" role="status">{msg}</p>}
      {codeGenere && (
        <section className="panel"><h2>Code à envoyer (affiché une seule fois)</h2>
          <p className="code-once">{codeGenere}</p></section>
      )}

      {section === "dashboard" && (
        <>
          <div className="stats">
            <div className="stat"><Icon name="users" size={24} /><b>{stats.inscrits}</b><span>Inscrits</span></div>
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
            </dl>
            <p className="note">Aucun chiffre de test n&apos;entre dans ces
              compteurs : seuls les paiements SasPay confirmés côté serveur
              comptent comme revenus.</p>
          </section>
          <div className="dash-grid">
            <section className="panel">
              <div className="panel-head"><h2>Inscriptions récentes</h2>
                <button type="button" className="text-link" onClick={() => setSection("inscrits")}>Tout voir</button></div>
              {membres.slice(0, 5).map((m) => (
                <p key={m.id} className="dash-line"><b>{m.nom}</b>
                  <span>{m.vip ? "VIP" : m.certifie ? "Certifié" : "Étudiant"} · {m.formations} formation{m.formations > 1 ? "s" : ""}</span></p>
              ))}
              {!membres.length && <p className="note">Aucun inscrit pour le moment.</p>}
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

      {section === "inscrits" && (
        <section className="panel">
          <h2>Inscrits ({membres.length})</h2>
          <label>Rechercher un inscrit</label>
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
          {!membresFiltres.length && <p className="note">Aucun inscrit ne correspond.</p>}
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

      {section === "contenus" && (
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
          <p className="note"><a href="/chat"><b>Ouvrir le chat des membres</b></a> ·
            {" "}<a href="/mon-espace"><b>Mon espace (toutes les salles)</b></a></p>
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
