"use client";
import { useCallback, useEffect, useState } from "react";
import { PACKS } from "@/lib/config";

type Membre = { id: string; nom: string; email?: string; telephone?: string;
  statut: string; certifie: boolean; vip: boolean; formations: number };
type Commande = { id: string; membre: string; montant: number; statut: string;
  reference?: string; created_at: string };
type Formation = { id: string; slug: string; titre: string; description?: string | null;
  prix_normal: number | null; prix_promo: number; publie: boolean; ordre: number };
type Module = { id: string; titre: string; epingle: boolean };
type Certificat = { id: string; numero: string; membre: string;
  formation: string; statut: string; created_at: string };
type Journal = { id: string; action: string; detail?: string; created_at: string };

const fmt = (n: number) => n.toLocaleString("fr-FR");

export function GestionClient() {
  const [autorise, setAutorise] = useState<boolean | null>(null);
  const [membres, setMembres] = useState<Membre[]>([]);
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [totalPaye, setTotalPaye] = useState(0);
  const [formations, setFormations] = useState<Formation[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [journal, setJournal] = useState<Journal[]>([]);
  const [certificats, setCertificats] = useState<Certificat[]>([]);
  const [nvTitre, setNvTitre] = useState(""); const [nvSlug, setNvSlug] = useState("");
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
  const [prix, setPrix] = useState<Record<string, string>>({});
  const [edition, setEdition] = useState<Record<string, { titre: string; description: string }>>({});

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
  useEffect(() => { charger(); }, [charger]);

  async function poster(url: string, body: unknown) {
    const r = await fetch(url, { method: "POST",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setMsg(d.error || "Action refusée."); return null; }
    return d;
  }
  async function actionMembre(id: string, action: string) {
    if (await poster("/api/admin/membres", { id, action })) { setMsg("Fait."); charger(); }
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
  async function sauverFormation(f: Formation) {
    const ed = edition[f.slug];
    const d = await poster("/api/admin/formations", {
      action: "formation", slug: f.slug,
      titre: ed?.titre?.trim() || f.titre,
      description: ed?.description ?? f.description ?? "",
      prix_normal: f.prix_normal, ordre: f.ordre, publie: f.publie,
      prix_promo: Number(prix[f.slug] ?? f.prix_promo),
    });
    if (d) { setMsg(`Formation « ${ed?.titre?.trim() || f.titre} » enregistrée.`); charger(); }
  }
  async function supprimerFormation(f: Formation) {
    if (!window.confirm(`Supprimer définitivement « ${f.titre} », sa salle et ses contenus ? Les inscriptions à cette formation seront retirées.`)) return;
    const d = await poster("/api/admin/formations", { action: "supprimer", slug: f.slug });
    if (d) { setMsg(`Formation « ${f.titre} » supprimée.`); charger(); }
  }
  async function ajouterFormation(e: React.FormEvent) {
    e.preventDefault();
    const slug = (nvSlug.trim() || nvTitre.trim()).toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const d = await poster("/api/admin/formations", {
      action: "formation", slug, titre: nvTitre.trim(),
      prix_normal: nvPrixNormal ? Number(nvPrixNormal) : null,
      prix_promo: Number(nvPrixPromo), publie: true,
      ordre: formations.length + 1,
    });
    if (d) {
      setMsg(`Formation « ${nvTitre.trim()} » ajoutée et publiée : elle apparaît au catalogue, à la page de choix et sa salle est ouverte.`);
      setNvTitre(""); setNvSlug(""); setNvPrixNormal(""); setNvPrixPromo("");
      charger();
    }
  }
  async function basculerPublie(f: Formation) {
    const d = await poster("/api/admin/formations", {
      action: "formation", slug: f.slug, titre: f.titre,
      prix_normal: f.prix_normal, prix_promo: f.prix_promo,
      ordre: f.ordre, publie: !f.publie,
    });
    if (d) { setMsg(f.publie ? `${f.titre} masquée du catalogue.` : `${f.titre} publiée au catalogue.`); charger(); }
  }
  async function actionCertificat(id: string, action: string) {
    if (await poster("/api/admin/certificats", { id, action })) { setMsg("Fait."); charger(); }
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

  if (autorise === null) return <section className="panel"><p className="note">Vérification…</p></section>;
  if (!autorise) {
    return (
      <section className="panel" style={{ textAlign: "center" }}>
        <p className="note">Connectez-vous avec le compte du propriétaire pour
          retrouver vos formations et vos salles.</p>
        <p><a className="btn btn-navy" href="/connexion" style={{ width: "auto" }}>Se connecter</a></p>
      </section>
    );
  }
  return (
    <>
      {msg && <p className="auth-msg" role="status">{msg}</p>}
      {codeGenere && (
        <section className="panel"><h2>Code à envoyer (affiché une seule fois)</h2>
          <p className="code-once">{codeGenere}</p></section>
      )}
      <section className="panel">
        <h2>Inscrits ({membres.length})</h2>
        <div className="table-wrap"><table className="admin-table">
          <thead><tr><th>Nom</th><th>Contact</th><th>Formations</th><th>Statut</th><th>Actions</th></tr></thead>
          <tbody>{membres.map((m) => (
            <tr key={m.id}>
              <td>{m.nom}{m.vip ? " · VIP" : ""}{m.certifie ? " · certifié" : ""}</td>
              <td>{m.email ?? ""}{m.telephone ? ` · ${m.telephone}` : ""}</td>
              <td>{m.formations}</td><td>{m.statut}</td>
              <td className="admin-actions">
                <button type="button" onClick={() => actionMembre(m.id, m.certifie ? "decertifier" : "certifier")}>
                  {m.certifie ? "Décertifier" : "Certifier"}</button>
                <button type="button" onClick={() => actionMembre(m.id, m.statut === "banni" ? "debannir" : "bannir")}>
                  {m.statut === "banni" ? "Débannir" : "Bannir"}</button>
              </td>
            </tr>))}</tbody>
        </table></div>
      </section>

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

      <section className="panel">
        <h2>Payeurs et paiements confirmés</h2>
        <p className="note">Total confirmé : <b>{fmt(totalPaye)} FCFA</b> (argent sur le solde SasPay).</p>
        <div className="table-wrap"><table className="admin-table">
          <thead><tr><th>Membre</th><th>Montant</th><th>Statut</th><th>Référence</th><th>Date</th></tr></thead>
          <tbody>{commandes.map((c) => (
            <tr key={c.id}><td>{c.membre}</td><td>{fmt(c.montant)} FCFA</td>
              <td>{c.statut}</td><td>{c.reference ?? "—"}</td>
              <td>{new Date(c.created_at).toLocaleDateString("fr-FR")}</td></tr>))}</tbody>
        </table></div>
        {!commandes.length && <p className="note">Aucun paiement enregistré pour le moment.</p>}
      </section>

      <section className="panel">
        <h2>Formations et prix</h2>
        <p className="note">Ajoutez une nouvelle formation : elle apparaît
          immédiatement au catalogue, à la page de choix/paiement et sa salle
          s&apos;ouvre. Les membres VIP y accèdent gratuitement.</p>
        <form onSubmit={ajouterFormation}>
          <label>Titre de la nouvelle formation</label>
          <input value={nvTitre} onChange={(e) => setNvTitre(e.target.value)}
            placeholder="Ex. Montage vidéo avec Premiere Pro" required />
          <label>Identifiant URL (optionnel, généré depuis le titre)</label>
          <input value={nvSlug} onChange={(e) => setNvSlug(e.target.value)}
            placeholder="ex. premiere-pro" />
          <label>Prix normal FCFA (optionnel, barré)</label>
          <input inputMode="numeric" value={nvPrixNormal}
            onChange={(e) => setNvPrixNormal(e.target.value)} placeholder="Ex. 20000" />
          <label>Prix promo FCFA</label>
          <input inputMode="numeric" value={nvPrixPromo}
            onChange={(e) => setNvPrixPromo(e.target.value)} placeholder="Ex. 15000" required />
          <button className="btn btn-gold" type="submit">Ajouter et publier la formation</button>
        </form>
        <h3 style={{ marginTop: 28 }}>Catalogue actuel</h3>
        {formations.map((f) => (
          <div key={f.slug} className="admin-row">
            <span className="grow"><b>{f.titre}</b>
              <small>{f.publie ? "Publiée" : "Masquée"} · prix normal {f.prix_normal ? fmt(f.prix_normal) + " FCFA" : "à configurer"}</small></span>
            <input aria-label={`Titre ${f.titre}`}
              value={edition[f.slug]?.titre ?? f.titre}
              onChange={(e) => setEdition((p) => ({ ...p, [f.slug]: { titre: e.target.value, description: p[f.slug]?.description ?? f.description ?? "" } }))} />
            <input aria-label={`Description ${f.titre}`} placeholder="Description courte"
              value={edition[f.slug]?.description ?? f.description ?? ""}
              onChange={(e) => setEdition((p) => ({ ...p, [f.slug]: { titre: p[f.slug]?.titre ?? f.titre, description: e.target.value } }))} />
            <input inputMode="numeric" aria-label={`Prix promo ${f.titre}`}
              value={prix[f.slug] ?? String(f.prix_promo)}
              onChange={(e) => setPrix((p) => ({ ...p, [f.slug]: e.target.value }))} />
            <button type="button" className="btn btn-navy btn-sm" style={{ width: "auto" }}
              onClick={() => sauverFormation(f)}>Enregistrer</button>
            <button type="button" className="btn btn-white btn-sm" style={{ width: "auto" }}
              onClick={() => basculerPublie(f)}>{f.publie ? "Masquer" : "Publier"}</button>
            <a className="btn btn-white btn-sm" style={{ width: "auto" }}
              href={`/salles/${f.slug}`}>Entrer dans la salle</a>
            <button type="button" className="btn btn-white btn-sm" style={{ width: "auto" }}
              onClick={() => supprimerFormation(f)}>Supprimer</button>
          </div>
        ))}
      </section>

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
                  await poster("/api/admin/formations",
                    { action: "epingler", id: m.id, epingle: !m.epingle }); charger();
                }}>{m.epingle ? "Désépingler" : "Épingler"}</button>
            </li>))}
        </ul>}
      </section>

      <section className="panel">
        <h2>Certificats émis ({certificats.length})</h2>
        {certificats.length ? (
          <div className="table-wrap"><table className="admin-table">
            <thead><tr><th>Numéro</th><th>Membre</th><th>Formation</th><th>Statut</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>{certificats.map((c) => (
              <tr key={c.id}>
                <td>{c.numero}</td><td>{c.membre}</td><td>{c.formation}</td>
                <td>{c.statut === "valide" ? "Valide" : "Révoqué"}</td>
                <td>{new Date(c.created_at).toLocaleDateString("fr-FR")}</td>
                <td className="admin-actions">
                  <button type="button"
                    onClick={() => actionCertificat(c.id, c.statut === "valide" ? "revoquer" : "retablir")}>
                    {c.statut === "valide" ? "Révoquer" : "Rétablir"}</button>
                </td>
              </tr>))}</tbody>
          </table></div>
        ) : <p className="note">Aucun certificat émis pour le moment.</p>}
        <p className="note"><a href="/chat"><b>Ouvrir le chat des membres</b></a> ·
          {" "}<a href="/mon-espace"><b>Mon espace (toutes les salles)</b></a></p>
      </section>

      <section className="panel">
        <h2>Sécurité</h2>
        <p className="note">Le code administrateur secret ouvre la gestion sans
          e-mail. Le régénérer invalide immédiatement l&apos;ancien.</p>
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
  );
}
