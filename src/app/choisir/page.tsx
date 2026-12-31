"use client";
import { useEffect, useMemo, useState } from "react";
import { FORMATIONS as FORMATIONS_CONFIG } from "@/lib/config";
type FormationChoix = { slug: string; titre: string; prixNormal: number | null; prixPromo: number };
import { SimplePage } from "@/components/ui";
import { AppShell, AppTitle } from "@/components/app-shell";
import { useMe } from "@/components/me-client";
import { COURSE_DETAILS } from "@/components/course-visual";

const fmt = (n: number) => n.toLocaleString("fr-FR");

// Paiement ouvert à TOUT LE MONDE, sans session préalable : formulaire
// acheteur intégré, compte créé ou relié automatiquement par e-mail, puis
// paiement SasPay. Aucune reconnexion membre imposée. Les salles s'ouvrent
// après confirmation du paiement côté serveur, jamais sur le retour page.
export default function Page() {
  const [formations, setFormations] = useState<FormationChoix[]>(
    FORMATIONS_CONFIG.map((f) => ({ ...f })));
  const [sel, setSel] = useState<string[]>([]);
  const [pack, setPack] = useState<"" | "pack-essentiel" | "pack-integral">("");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [pays, setPays] = useState("Togo");
  const [ville, setVille] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [conditions, setConditions] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [retour, setRetour] = useState("");

  const total = useMemo(() => {
    if (pack === "pack-essentiel") return 60000;
    if (pack === "pack-integral") return 150000;
    return formations.filter((f) => sel.includes(f.slug))
      .reduce((s, f) => s + f.prixPromo, 0);
  }, [sel, pack, formations]);

  // Catalogue évolutif (base) + présélection depuis les cartes formations.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pre = params.get("formation");
    if (pre) setSel([pre]);
    const prePack = params.get("pack");
    if (prePack === "pack-essentiel" || prePack === "pack-integral") setPack(prePack);
    fetch("/api/public", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.formations) && d.formations.length) {
          setFormations(d.formations);
        }
      })
      .catch(() => undefined);
  }, []);

  // Pré-remplissage doux si déjà connecté (session partagée, un seul
  // appel /api/me par page ; jamais obligatoire pour payer).
  const moi = useMe();
  useEffect(() => {
    if (moi?.connecte) {
      if (moi.nom) setNom((v) => v || moi.nom || "");
      if (moi.email) setEmail((v) => v || moi.email || "");
    }
  }, [moi]);

  // Retour depuis SasPay : vérification serveur du statut, le retour seul
  // ne prouve pas le paiement.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const commande = params.get("commande");
    if (!commande) return;
    let essais = 0;
    let stop = false;
    const verifier = async () => {
      try {
        const r = await fetch(`/api/paiement/statut?commande=${commande}`);
        const d = await r.json().catch(() => ({}));
        if (stop) return;
        if (d.statut === "paid") {
          setRetour("Paiement confirmé par SasPay : vos salles sont ouvertes. Connectez-vous avec votre e-mail (ou Continuer avec Google) pour entrer dans votre espace.");
          return;
        }
        if (d.statut === "failed" || d.statut === "cancelled") {
          setRetour("Le paiement n'a pas abouti et aucun accès n'a été ouvert. Vous pouvez réessayer ci-dessous.");
          return;
        }
      } catch { /* on réessaie */ }
      essais += 1;
      if (!stop && essais < 6) {
        setRetour("Paiement en cours de vérification auprès de SasPay… vos salles s'ouvriront dès la confirmation reçue par le serveur.");
        setTimeout(verifier, 4000);
      } else if (!stop) {
        setRetour("Vérification toujours en cours : si SasPay a confirmé votre paiement, vos salles s'ouvriront automatiquement. Connectez-vous dans quelques minutes avec votre e-mail pour vérifier votre espace.");
      }
    };
    verifier();
    return () => { stop = true; };
  }, []);

  function toggle(slug: string) {
    setPack("");
    setSel((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug]));
  }

  async function payer() {
    setMsg("");
    if (total === 0) return setMsg("Choisissez au moins une formation ou un pack.");
    if (nom.trim().length < 2) return setMsg("Entrez votre nom complet.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setMsg("Entrez une adresse e-mail valide : votre compte y sera relié.");
    }
    if (telephone.replace(/\D/g, "").length < 8) return setMsg("Entrez votre numéro WhatsApp.");
    if (!pays.trim()) return setMsg("Entrez votre pays.");
    if (!ville.trim()) return setMsg("Entrez votre ville.");
    if (password && password.length < 8) {
      return setMsg("Mot de passe : 8 caractères minimum, ou laissez le champ vide pour créer le compte automatiquement.");
    }
    if (!conditions) return setMsg("Cochez l'acceptation des conditions pour payer.");
    setBusy(true);
    try {
      const controleur = new AbortController();
      const minuteur = setTimeout(() => controleur.abort(), 25000);
      const r = await fetch("/api/paiement/saspay/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controleur.signal,
        body: JSON.stringify({
          nom: nom.trim(), email: email.trim(), telephone: telephone.trim(),
          pays: pays.trim(), ville: ville.trim(),
          password: password || undefined,
          courses: pack ? [] : sel, pack: pack || null,
        }),
      });
      clearTimeout(minuteur);
      const d = await r.json().catch(() => ({}));
      if (d.checkoutUrl) {
        setMsg("Redirection vers la page de paiement sécurisée SasPay (mobile money et carte bancaire)…");
        window.location.href = d.checkoutUrl;
        return;
      }
      if (d.message) {
        setMsg(d.message + (d.reference ? ` Référence de votre commande : ${d.reference}.` : ""));
      } else {
        setMsg(d.error || "Paiement momentanément indisponible, réessayez. Aucun montant n'a été prélevé.");
      }
    } catch {
      setMsg("La connexion prend trop de temps (réseau lent). Réessayez : aucun montant n'a été prélevé tant que la page SasPay ne s'est pas ouverte.");
    } finally { setBusy(false); }
  }

  const contenu = (<>
      <div className="panel">
        {retour && <p className="auth-msg" role="status">{retour}{" "}
          <a href="/connexion"><b>Se connecter</b></a> · <a href="/mon-espace"><b>Mon espace</b></a></p>}

        <h2>Nos formules</h2>
        <label className={"choice" + (pack === "pack-essentiel" ? " sel" : "")}>
          <input type="radio" name="pack" checked={pack === "pack-essentiel"}
            onChange={() => { setPack("pack-essentiel"); setSel([]); }} />
          <span className="grow"><b>Pack essentiel</b>
            <small>Formations principales, salles essentielles, chat communautaire</small></span>
          <span className="amt">60 000 FCFA</span>
        </label>
        <label className={"choice" + (pack === "pack-integral" ? " sel" : "")}>
          <input type="radio" name="pack" checked={pack === "pack-integral"}
            onChange={() => { setPack("pack-integral"); setSel([]); }} />
          <span className="grow"><b>Pack intégral — membre VIP certifié</b>
            <small>Toutes les formations actuelles et futures gratuites, toutes les salles</small></span>
          <span className="amt">150 000 FCFA</span>
        </label>

        <h2 style={{ marginTop: 34 }}>Ou composez votre parcours à la carte</h2>
        {formations.map((f) => (
          <label key={f.slug} className={"choice" + (sel.includes(f.slug) ? " sel" : "")}>
            <input type="checkbox" checked={sel.includes(f.slug)} onChange={() => toggle(f.slug)} />
            <span className="grow"><b>{f.titre}</b>
              <small>{COURSE_DETAILS[f.slug]?.desc ?? "Salle dédiée, discussion directe, assistant IA"}</small></span>
            <span className="amt">{f.prixNormal ? <s className="amt-old">{fmt(f.prixNormal)}</s> : null} {fmt(f.prixPromo)} FCFA</span>
          </label>
        ))}

        <h2 style={{ marginTop: 38 }}>Vos informations pour payer</h2>
        <p className="note">
          Pas besoin d&apos;être déjà membre ni de vous reconnecter : remplissez
          ce formulaire, votre compte HICFND ACADEMIA est créé ou relié
          automatiquement à votre e-mail, puis vous payez par SasPay. Si votre
          e-mail a déjà un compte, il est reconnu sans doublon et le paiement
          n&apos;est pas bloqué. Vos salles s&apos;ouvrent après confirmation
          du paiement par SasPay.
        </p>
        <form onSubmit={(e) => { e.preventDefault(); payer(); }}>
          <label>Nom complet</label>
          <input autoComplete="name" placeholder="Votre nom et prénom"
            value={nom} onChange={(e) => setNom(e.target.value)} />
          <label>Adresse e-mail</label>
          <input type="email" autoComplete="email" placeholder="vous@exemple.com"
            value={email} onChange={(e) => setEmail(e.target.value)} />
          <label>Téléphone (WhatsApp)</label>
          <input type="tel" autoComplete="tel" placeholder="+228 90 00 00 00"
            value={telephone} onChange={(e) => setTelephone(e.target.value)} />
          <div className="form-grid">
            <div>
              <label>Pays</label>
              <input autoComplete="country-name" value={pays}
                onChange={(e) => setPays(e.target.value)} />
            </div>
            <div>
              <label>Ville</label>
              <input autoComplete="address-level2" placeholder="Lomé"
                value={ville} onChange={(e) => setVille(e.target.value)} />
            </div>
          </div>
          <label>Mot de passe de votre compte (optionnel)</label>
          <div className="pw-wrap">
            <input type={showPw ? "text" : "password"} autoComplete="new-password"
              placeholder="8 caractères minimum, ou laissez vide"
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="eye-btn" onClick={() => setShowPw(!showPw)}
              aria-label={showPw ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              title={showPw ? "Masquer" : "Afficher"}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M2.5 12C3.5 9.5 7 5 12 5s8.5 4.5 9.5 7c-1 2.5-4.5 7-9.5 7S3.5 14.5 2.5 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          </div>
          <p className="note">
            Nouveau compte : choisissez un mot de passe, ou laissez vide et le
            compte est créé automatiquement (vous définirez votre mot de passe
            ensuite, ou entrerez avec Google et le même e-mail). Compte déjà
            existant : ce champ est ignoré, connectez-vous après le paiement
            avec votre mot de passe habituel.
          </p>
          <label className="check-row">
            <input type="checkbox" checked={conditions}
              onChange={(e) => setConditions(e.target.checked)} />
            <span>J&apos;accepte les conditions de HICFND ACADEMIA et je confirme
              l&apos;exactitude de mes informations.</span>
          </label>

          <div className="total-bar">
            <div>
              <div style={{ fontSize: 13, letterSpacing: ".12em", color: "#c3cdea" }}>TOTAL À PAYER</div>
              <div className="sum">{fmt(total)} FCFA</div>
            </div>
            <button className="btn btn-gold" type="submit" disabled={busy || total === 0}>
              {busy ? "Préparation du paiement…" : "Payer avec SasPay et ouvrir mes salles"}
            </button>
          </div>
        </form>
        {msg && <p className="auth-msg" role="status">{msg}</p>}
        <p className="note">Chaque formation achetée ouvre uniquement sa salle.
          Tous les membres actifs accèdent au chat complet de l&apos;académie.
          Déjà membre ? Vous pouvez aussi <a href="/connexion"><b>vous connecter</b></a>,
          mais ce n&apos;est pas obligatoire pour payer.</p>
      </div>
    </>);
  // Connecté : shell étudiant sidebar, sans header/footer marketing.
  // Visiteur : page publique (paiement ouvert à tout le monde).
  if (moi?.connecte) {
    return (
      <AppShell variant="member" active="choisir">
        <AppTitle title="Choisir mes formations"
          body="Sélectionnez vos formations à la carte, ou un pack. Paiement sécurisé SasPay (mobile money et carte bancaire) : vos salles s'ouvrent après confirmation." />
        {contenu}
      </AppShell>
    );
  }
  return (
    <SimplePage kicker="VOTRE PARCOURS" title="Choisir mes formations"
      lead="Sélectionnez vos formations à la carte, ou un pack. Tout le monde peut payer ici, sans être déjà membre : votre compte est créé ou relié automatiquement. Paiement sécurisé SasPay (mobile money et carte bancaire).">
      {contenu}
    </SimplePage>
  );
}
