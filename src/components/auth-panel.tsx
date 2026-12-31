"use client";
import { useState } from "react";
import { supabaseBrowser, AUTH_NOT_CONFIGURED } from "@/lib/supabase-browser";
import { LOGO_ACADEMIA } from "@/lib/logos";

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

function GoogleG() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/>
    </svg>
  );
}

// Timeout clair : jamais de spinner infini sur connexion lente.
function avecTimeout<T>(promesse: PromiseLike<T>, ms = 12000): Promise<T> {
  return Promise.race([
    Promise.resolve(promesse),
    new Promise<T>((_, rejeter) =>
      setTimeout(() => rejeter(new Error("TIMEOUT")), ms)),
  ]);
}
const MSG_LENT = "La connexion prend trop de temps (réseau lent). Réessayez, ou utilisez Continuer avec Google / votre code d'accès.";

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
  const [etape, setEtape] = useState<"form" | "verification">("form");
  const [codeVerif, setCodeVerif] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [codeAdmin, setCodeAdmin] = useState("");
  const [taps, setTaps] = useState<{n:number;t:number}>({n:0,t:0});

  async function connexionAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (codeAdmin.trim().length < 4) return setMsg("Entrez votre code.");
    setBusy(true); setMsg("");
    try {
      const r = await avecTimeout(fetch("/api/admin/code/connexion", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeAdmin.trim() }),
      }));
      const d = await r.json().catch(() => ({}));
      if (r.ok) { window.location.href = "/gestion"; return; }
      setMsg(d.error || "Code incorrect.");
    } catch (err) {
      setMsg(err instanceof Error && err.message === "TIMEOUT" ? MSG_LENT
        : "Connexion momentanément indisponible, réessayez.");
    } finally { setBusy(false); }
  }
  // Entrée secrète non libellée : 5 taps rapides sur le logo.
  function tapLogo() {
    const maintenant = Date.now();
    const n = maintenant - taps.t < 2500 ? taps.n + 1 : 1;
    setTaps({ n, t: maintenant });
    if (n >= 5) { setAdminOpen(true); setTaps({ n: 0, t: 0 }); }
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
    // Parcours minimal : nom, e-mail et mot de passe suffisent.
    // Téléphone et ville sont optionnels, complétables plus tard.
    if (password.length < 8) return setMsg("Mot de passe : 8 caractères minimum.");
    if (password !== password2) return setMsg("Les deux mots de passe ne correspondent pas.");
    if (!conditions) return setMsg("Cochez l'acceptation des conditions pour continuer.");
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true);
    let data, error;
    try {
    ({ data, error } = await avecTimeout(sb.auth.signUp({
      email: email.trim(), password,
      options: {
        emailRedirectTo: window.location.origin + "/auth/callback",
        data: { nom_complet: nom.trim(), telephone: telephone.trim(), pays, ville: ville.trim() },
      },
    })));
    } catch { setBusy(false); return setMsg(MSG_LENT); }
    setBusy(false);
    if (error) return setMsg("Inscription impossible : " + error.message);
    if (data.session) {
      window.location.href = "/mon-espace"; return;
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
    let error;
    try {
      ({ error } = await avecTimeout(sb.auth.verifyOtp({
        email: email.trim(), token: codeVerif.trim(), type: "signup",
      })));
    } catch { setBusy(false); return setMsg(MSG_LENT); }
    setBusy(false);
    if (error) return setMsg("Code refusé : " + error.message);
    window.location.href = "/mon-espace";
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
    try {
      const { data, error } = await avecTimeout(
        sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password }));
      if (error) {
        const m = (error.message || "").toLowerCase();
        setMsg(m.includes("not confirmed") || m.includes("confirm")
          ? "Votre e-mail n'est pas encore vérifié : entrez le code reçu par e-mail, ou utilisez Continuer avec Google."
          : "Connexion refusée : e-mail ou mot de passe incorrect.");
        return;
      }
      if (data.session) { window.location.href = "/mon-espace"; return; }
      setMsg("Session non établie, réessayez ou utilisez Continuer avec Google.");
    } catch {
      setMsg(MSG_LENT);
    } finally { setBusy(false); }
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
    if (codeAcces.trim().length < 4) return setMsg("Entrez votre code d'accès.");
    setBusy(true);
    try {
      const r = await avecTimeout(fetch("/api/auth/code-acces", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeAcces.trim() }),
      }));
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setMsg(d.error || "Code d'accès refusé.");
      } else {
        window.location.href = "/mon-espace";
      }
    } catch (err) {
      setMsg(err instanceof Error && err.message === "TIMEOUT" ? MSG_LENT
        : "Connexion impossible pour le moment, réessayez.");
    } finally { setBusy(false); }
  }

  async function google() {
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true); setMsg("");
    const { data, error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: {
        // Retour sur le domaine réellement visité (Site URL Supabase doit
        // lister ce domaine + /auth/callback). L'écran Google affiche le
        // domaine d'authentification Supabase tant qu'aucun domaine
        // personnalisé Supabase n'est branché : voir
        // docs/AUTH_SUPABASE_GOOGLE_SMTP.md §5, le code seul ne le change pas.
        redirectTo: window.location.origin + "/auth/callback",
        skipBrowserRedirect: true,
      },
    });
    if (error || !data?.url) {
      setBusy(false);
      return setMsg("La connexion Google n'a pas abouti. Utilisez votre e-mail et votre mot de passe, ou votre code d'accès.");
    }
    // Vérification préalable : si le fournisseur Google n'est pas encore
    // activé côté serveur, on affiche un message propre ici, jamais la
    // page technique brute du fournisseur.
    try {
      const r = await fetch(data.url, { redirect: "manual" });
      if (r.type !== "opaqueredirect" && !r.ok) {
        setBusy(false);
        return setMsg("La connexion Google n'a pas abouti. Utilisez votre e-mail et votre mot de passe, ou votre code d'accès.");
      }
    } catch { /* réseau : on laisse le navigateur suivre la redirection */ }
    window.location.href = data.url;
  }

  return (
    <div className="panel">
      <div className="auth-logo" onClick={tapLogo}>
        <img src={LOGO_ACADEMIA} alt="Logo HICFND ACADEMIA" width={92} height={92} />
      </div>
      <button type="button" className="btn btn-google btn-google-top" onClick={google} disabled={busy}>
        <GoogleG /> Continuer avec Google
      </button>
      <div className="auth-sep">ou avec votre compte HICFND ACADEMIA</div>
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
            Vous avez reçu un code d&apos;accès ?
            Entrez-le ici, le code seul suffit : la formation incluse dans votre inscription est déjà
            réglée, vous ne payez pas une deuxième fois. Les autres formations
            restent à acheter normalement.
          </p>
          <label>Votre code d&apos;accès</label>
          <input autoComplete="one-time-code" placeholder="Votre code d'accès"
            value={codeAcces} onChange={(e) => setCodeAcces(e.target.value)} />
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
          <label>Téléphone WhatsApp (optionnel)</label>
          <input type="tel" autoComplete="tel" placeholder="+228"
            value={telephone} onChange={(e) => setTelephone(e.target.value)} />
          <label>Ville (optionnel)</label>
          <input autoComplete="address-level2" placeholder=""
            value={ville} onChange={(e) => setVille(e.target.value)} />
          <label>Pays (optionnel)</label>
          <input autoComplete="country-name" value={pays}
            onChange={(e) => setPays(e.target.value)} />
          <label>Adresse e-mail (votre identifiant de connexion)</label>
          <input type="email" autoComplete="email" placeholder=""
            value={email} onChange={(e) => setEmail(e.target.value)} />
          <PasswordField label="Mot de passe" value={password}
            onChange={setPassword} autoComplete="new-password" placeholder="" />
          <p className="note">Touchez l&apos;œil pour vérifier votre saisie avant de valider.</p>
          <PasswordField label="Confirmer le mot de passe" value={password2}
            onChange={setPassword2} autoComplete="new-password" placeholder="" />
          <div className="photo-card">
            <div className="photo-row">
              {photoUrl
                ? <img className="photo-preview" src={photoUrl} alt="Aperçu de votre photo de profil" />
                : <span className="photo-initial" aria-hidden="true">H</span>}
              <div>
                <b>Photo de profil (optionnel)</b>
                <p className="note">JPEG, PNG, WebP ou GIF, 2 Mo maximum. Elle
                  s&apos;affichera dans votre espace membre et dans le chat, et
                  vous pourrez la changer à tout moment dans votre profil.</p>
                <label className="photo-btn">
                  {photo ? "Changer la photo" : "Ajouter une photo"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" hidden
                    onChange={(e) => choisirPhoto(e.target.files?.[0] ?? null)} />
                </label>
                {photo && <span className="photo-name">{photo.name}</span>}
              </div>
            </div>
          </div>
          <label className="check-row">
            <input type="checkbox" checked={conditions}
              onChange={(e) => setConditions(e.target.checked)} />
            <span>J&apos;accepte les conditions d&apos;utilisation et la
              politique de confidentialité : je crée d&apos;abord mon compte
              membre et j&apos;arrive directement sur mon profil, puis je
              choisis mes formations quand je le souhaite. Chaque formation
              achetée ouvre uniquement sa salle correspondante, et le chat
              communautaire s&apos;ouvre dès ma première formation payée, mon
              pack ou mon inscription directe incluse.</span>
          </label>
          <p className="auth-legal-links">
            <a href="/conditions">Conditions d&apos;utilisation</a> · <a href="/confidentialite">Politique de confidentialité</a>
          </p>
          <button className="btn btn-navy" type="submit" disabled={busy}>
            {busy ? "Inscription en cours…" : "Créer mon compte membre →"}
          </button>
          <p className="note auth-switch">Déjà membre ? <a href="/connexion"><b>Se connecter</b></a></p>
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

      {msg && <p className="auth-msg" role="status">{msg}</p>}
      {mode === "connexion" && adminOpen && (
        <form onSubmit={connexionAdmin}>
          <PasswordField label="Code" value={codeAdmin}
            onChange={setCodeAdmin} autoComplete="one-time-code"
            placeholder="••••••••" />
          <button className="btn btn-gold" type="submit" disabled={busy}>
            {busy ? "Vérification…" : "Continuer"}
          </button>
        </form>
      )}
    </div>
  );
}
