"use client";
import { useState } from "react";
import { supabaseBrowser, AUTH_NOT_CONFIGURED } from "@/lib/supabase-browser";

// Règle HICFND ACADEMIA :
// - Inscription : formulaire COMPLET (nom, e-mail, téléphone, pays, ville,
//   mot de passe, photo optionnelle), puis code de vérification par e-mail.
// - OU code d'accès généré par l'administration (personne déjà inscrite par
//   l'admin) : accès sans repayer la formation incluse.
// - Connexion : e-mail + mot de passe personnel, OU code d'accès admin.
// - Google : option supplémentaire, jamais un remplacement.

function Eye({ show, onToggle, label }: { show: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" className="eye-btn" onClick={onToggle}
      aria-label={show ? `Masquer ${label}` : `Afficher ${label}`} title={show ? "Masquer" : "Afficher"}>
      {show ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M3 3l18 18M10.6 5.2A9.8 9.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7a12.6 12.6 0 0 1-2.7 3.7M6.6 6.9A12.4 12.4 0 0 0 2.5 12c1 2.5 4.5 7 9.5 7 1.5 0 2.9-.4 4.1-1" />
          <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M2.5 12C3.5 9.5 7 5 12 5s8.5 4.5 9.5 7c-1 2.5-4.5 7-9.5 7S3.5 14.5 2.5 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </button>
  );
}

function PasswordField({ label, value, onChange, autoComplete, placeholder }: {
  label: string; value: string; onChange: (v: string) => void;
  autoComplete: string; placeholder?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label>{label}</label>
      <div className="pw-wrap">
        <input type={show ? "text" : "password"} autoComplete={autoComplete}
          placeholder={placeholder} value={value}
          onChange={(e) => onChange(e.target.value)} />
        <Eye show={show} onToggle={() => setShow(!show)} label={label.toLowerCase()} />
      </div>
    </div>
  );
}

export function AuthPanel({ mode }: { mode: "inscription" | "connexion" }) {
  const [tab, setTab] = useState<"principal" | "code">("principal");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [pays, setPays] = useState("Togo");
  const [ville, setVille] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [conditions, setConditions] = useState(false);
  const [codeAcces, setCodeAcces] = useState("");
  const [cible, setCible] = useState("");
  const [etape, setEtape] = useState<"form" | "verification">("form");
  const [codeVerif, setCodeVerif] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [codeAdmin, setCodeAdmin] = useState("");

  async function connexionAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (codeAdmin.trim().length < 4) return setMsg("Entrez le code administrateur.");
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/admin/code/connexion", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeAdmin.trim() }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok) window.location.href = "/gestion";
      else setMsg(d.error || "Code administrateur incorrect.");
    } catch { setMsg("Connexion administrateur momentanément indisponible."); }
    setBusy(false);
  }
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  function choisirPhoto(f: File | null) {
    if (!f) { setPhoto(null); setPhotoUrl(""); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      setMsg("Photo refusée : choisissez une image JPG, PNG ou WebP."); return;
    }
    if (f.size > 2 * 1024 * 1024) {
      setMsg("Photo refusée : 2 Mo maximum."); return;
    }
    setPhoto(f); setPhotoUrl(URL.createObjectURL(f)); setMsg("");
  }

  async function inscrire(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (nom.trim().length < 2) return setMsg("Entrez votre nom complet.");
    if (!email.includes("@")) return setMsg("Entrez une adresse e-mail valide.");
    if (telephone.trim().length < 8) return setMsg("Entrez votre numéro de téléphone (WhatsApp).");
    if (!ville.trim()) return setMsg("Entrez votre ville.");
    if (password.length < 8) return setMsg("Mot de passe : 8 caractères minimum.");
    if (password !== password2) return setMsg("Les deux mots de passe ne correspondent pas.");
    if (!conditions) return setMsg("Cochez l'acceptation des conditions pour continuer.");
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true);
    const { data, error } = await sb.auth.signUp({
      email: email.trim(), password,
      options: {
        emailRedirectTo: window.location.origin + "/auth/callback",
        data: { nom_complet: nom.trim(), telephone: telephone.trim(), pays, ville: ville.trim() },
      },
    });
    setBusy(false);
    if (error) return setMsg("Inscription impossible : " + error.message);
    if (data.session) {
      window.location.href = "/choisir"; return;
    }
    setEtape("verification");
    setMsg(
      "Inscription reçue. HICFND ACADEMIA vient d'envoyer un code de vérification à " +
      email + " : entrez-le ci-dessous pour activer votre compte." +
      (photo ? " Votre photo pourra être ajoutée à votre profil juste après la vérification." : "")
    );
  }

  async function verifierEmail() {
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true); setMsg("");
    const { error } = await sb.auth.verifyOtp({
      email: email.trim(), token: codeVerif.trim(), type: "signup",
    });
    setBusy(false);
    if (error) return setMsg("Code refusé : " + error.message);
    window.location.href = "/choisir";
  }

  async function renvoyerCode() {
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true);
    const { error } = await sb.auth.resend({ type: "signup", email: email.trim() });
    setBusy(false);
    setMsg(error ? "Renvoi impossible : " + error.message
      : "Un nouveau code de vérification vient d'être envoyé à " + email + ".");
  }

  async function connecter(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (!email.includes("@")) return setMsg("Entrez votre adresse e-mail.");
    if (!password) return setMsg("Entrez votre mot de passe.");
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true);
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return setMsg("Connexion refusée : e-mail ou mot de passe incorrect.");
    window.location.href = "/mon-espace";
  }

  async function motDePasseOublie() {
    if (!email.includes("@")) return setMsg("Entrez d'abord votre adresse e-mail ci-dessus.");
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true);
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + "/auth/callback",
    });
    setBusy(false);
    setMsg(error ? "Envoi impossible : " + error.message
      : "Un e-mail de réinitialisation vient d'être envoyé à " + email + ".");
  }

  async function avecCodeAcces(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (codeAcces.trim().length < 4) return setMsg("Entrez le code d'accès reçu de l'administration.");
    if (cible.trim().length < 4) return setMsg("Entrez l'e-mail ou le numéro de téléphone donné à l'administration.");
    setBusy(true);
    try {
      const r = await fetch("/api/auth/code-acces", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeAcces.trim(), cible: cible.trim() }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setMsg(d.error || "Code d'accès refusé.");
      } else {
        window.location.href = "/mon-espace";
      }
    } catch {
      setMsg("Connexion impossible pour le moment, réessayez.");
    }
    setBusy(false);
  }

  async function google() {
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true); setMsg("");
    const { error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/auth/callback" },
    });
    if (error) { setBusy(false); setMsg("Google impossible : " + error.message); }
  }

  return (
    <div className="panel">
      {!configured && tab === "principal" && <p className="auth-msg">{AUTH_NOT_CONFIGURED}</p>}

      <div className="auth-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "principal"}
          className={tab === "principal" ? "auth-tab active" : "auth-tab"}
          onClick={() => { setTab("principal"); setMsg(""); }}>
          {mode === "inscription" ? "Inscription complète" : "E-mail + mot de passe"}
        </button>
        <button type="button" role="tab" aria-selected={tab === "code"}
          className={tab === "code" ? "auth-tab active" : "auth-tab"}
          onClick={() => { setTab("code"); setMsg(""); }}>
          J&apos;ai un code d&apos;accès
        </button>
      </div>

      {tab === "code" ? (
        <form onSubmit={avecCodeAcces}>
          <p className="note">
            L&apos;administration vous a déjà inscrit et envoyé un code d&apos;accès ?
            Entrez-le ici : la formation incluse dans votre inscription est déjà
            réglée, vous ne payez pas une deuxième fois. Les autres formations
            restent à acheter normalement.
          </p>
          <label>Code d&apos;accès reçu de l&apos;administration</label>
          <input autoComplete="one-time-code" placeholder="Votre code d'accès"
            value={codeAcces} onChange={(e) => setCodeAcces(e.target.value)} />
          <label>E-mail ou téléphone donné à l&apos;administration</label>
          <input autoComplete="username" placeholder="vous@exemple.com ou +228 …"
            value={cible} onChange={(e) => setCible(e.target.value)} />
          <button className="btn btn-navy" type="submit" disabled={busy}>
            {busy ? "Vérification du code…" : "Accéder à mon espace"}
          </button>
        </form>
      ) : etape === "verification" ? (
        <div>
          <label>Code de vérification reçu par e-mail</label>
          <input inputMode="numeric" autoComplete="one-time-code" placeholder="123456"
            value={codeVerif} onChange={(e) => setCodeVerif(e.target.value)} />
          <button className="btn btn-gold" onClick={verifierEmail} disabled={busy}>
            {busy ? "Vérification…" : "Valider mon compte"}
          </button>
          <button className="btn btn-google" onClick={renvoyerCode} disabled={busy}>
            Renvoyer le code
          </button>
        </div>
      ) : mode === "inscription" ? (
        <form onSubmit={inscrire}>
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
          <PasswordField label="Mot de passe (8 caractères minimum)" value={password}
            onChange={setPassword} autoComplete="new-password" placeholder="Votre mot de passe personnel" />
          <PasswordField label="Confirmer le mot de passe" value={password2}
            onChange={setPassword2} autoComplete="new-password" placeholder="Répétez le mot de passe" />
          <label>Photo de profil (optionnel, JPG/PNG/WebP, 2 Mo max)</label>
          <div className="photo-row">
            {photoUrl
              ? <img className="photo-preview" src={photoUrl} alt="Aperçu de votre photo de profil" />
              : <span className="photo-empty" aria-hidden="true">Photo</span>}
            <input type="file" accept="image/jpeg,image/png,image/webp"
              onChange={(e) => choisirPhoto(e.target.files?.[0] ?? null)} />
          </div>
          <label className="check-row">
            <input type="checkbox" checked={conditions}
              onChange={(e) => setConditions(e.target.checked)} />
            <span>J&apos;accepte les conditions de HICFND ACADEMIA et je confirme
              l&apos;exactitude de mes informations.</span>
          </label>
          <button className="btn btn-navy" type="submit" disabled={busy}>
            {busy ? "Inscription en cours…" : "Créer mon compte"}
          </button>
          <p className="note">Après l&apos;inscription, un code de vérification vous
            sera envoyé par e-mail pour activer votre compte, puis vous choisirez
            vos formations.</p>
        </form>
      ) : (
        <form onSubmit={connecter}>
          <label>Adresse e-mail</label>
          <input type="email" autoComplete="email" placeholder="vous@exemple.com"
            value={email} onChange={(e) => setEmail(e.target.value)} />
          <PasswordField label="Mot de passe" value={password}
            onChange={setPassword} autoComplete="current-password" placeholder="Votre mot de passe personnel" />
          <button className="btn btn-navy" type="submit" disabled={busy}>
            {busy ? "Connexion…" : "Se connecter"}
          </button>
          <p className="note">
            <a href="#" onClick={(e) => { e.preventDefault(); motDePasseOublie(); }}>
              <b>Mot de passe oublié ?</b>
            </a>{" "}
            Pas encore membre ? <a href="/inscription"><b>Rejoindre l&apos;académie</b></a>.
          </p>
        </form>
      )}

      <div className="auth-sep">ou, en option</div>
      <button className="btn btn-google" onClick={google} disabled={busy}>
        Continuer avec Google
      </button>
      {msg && <p className="auth-msg" role="status">{msg}</p>}
      {mode === "connexion" && (
        <p className="note" style={{ textAlign: "center", marginTop: 18 }}>
          <a href="#" onClick={(e) => { e.preventDefault(); setAdminOpen((o) => !o); }}>
            Code administrateur
          </a>
        </p>
      )}
      {mode === "connexion" && adminOpen && (
        <form onSubmit={connexionAdmin}>
          <PasswordField label="Code administrateur" value={codeAdmin}
            onChange={setCodeAdmin} autoComplete="one-time-code"
            placeholder="Votre code secret administrateur" />
          <button className="btn btn-gold" type="submit" disabled={busy}>
            {busy ? "Vérification…" : "Ouvrir la gestion"}
          </button>
        </form>
      )}
    </div>
  );
}
