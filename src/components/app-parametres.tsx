"use client";
import { useEffect, useState, type ReactNode } from "react";
import { useMe, deconnexion } from "@/components/me-client";
import { supabaseBrowser } from "@/lib/supabase-browser";
import {
  NAVY, GOLD, GOLD2, MUTED, LINE, SERIF, ecran, titreEcran, carte, vide,
  note, btnNavy, btnBlanc, avatar, fmtDate,
} from "@/components/app-ecrans-style";

// Écran Paramètres de l'application (maquette lot B) : profil réel
// (/api/me), Informations personnelles, Changer le mot de passe
// (Supabase), Photo de profil (locale à l'application), Notifications
// (événements réels du compte), Langue Français, Thème Clair, et
// Gestion propriétaire uniquement si le compte est administrateur.

function Feuille({ titre, fermer, children }: {
  titre: string; fermer: () => void; children: ReactNode;
}) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(7,22,51,.55)", zIndex: 80,
      display: "flex", alignItems: "flex-end",
    }} onClick={fermer}>
      <div role="dialog" aria-label={titre} onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fbf7ee", width: "100%", maxHeight: "92dvh", overflowY: "auto",
          borderRadius: "24px 24px 0 0", padding: "22px 22px 28px",
          maxWidth: 640, margin: "0 auto", boxSizing: "border-box",
        }}>
        <button type="button" onClick={fermer} aria-label="Fermer" style={{
          float: "right", background: "#f5ecd7", border: 0, width: 38, height: 38,
          borderRadius: "50%", fontSize: 18, color: NAVY, cursor: "pointer",
        }}>✕</button>
        <h2 style={{ fontFamily: SERIF, color: NAVY, margin: "4px 0 10px", fontSize: 25 }}>
          {titre}</h2>
        {children}
      </div>
    </div>
  );
}

export default function AppParametres() {
  const moi = useMe();
  const [feuille, setFeuille] = useState<null | "infos" | "mdp" | "photo" | "notifs">(null);
  const [photo, setPhoto] = useState("");
  const [notifs, setNotifs] = useState(true);
  const [mdp, setMdp] = useState("");
  const [mdp2, setMdp2] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      setPhoto(localStorage.getItem("hicfnd-photo") || "");
      setNotifs(localStorage.getItem("hicfnd-notifs") !== "0");
    } catch { /* stockage indisponible */ }
  }, []);

  const ligne = (icone: string, label: string, action?: () => void, valeur?: ReactNode) => (
    <button type="button" onClick={action} disabled={!action} style={{
      display: "flex", gap: 14, alignItems: "center", width: "100%", textAlign: "left",
      background: "none", border: 0, borderBottom: "1px solid #f0e7d2",
      padding: "17px 2px", fontSize: 15.5, color: "#1a2340",
      cursor: action ? "pointer" : "default",
    }}>
      <span aria-hidden="true" style={{ color: GOLD2, fontSize: 19, width: 24, textAlign: "center" }}>
        {icone}</span>
      <span>{label}</span>
      {valeur ?? (action
        ? <span style={{ marginLeft: "auto", color: MUTED }}>›</span> : null)}
    </button>
  );
  const groupe = (titre: string, children: ReactNode) => (
    <div style={{ marginTop: 22 }}>
      <h3 style={{ fontFamily: SERIF, color: NAVY, fontSize: 16, margin: "0 0 6px" }}>{titre}</h3>
      {children}
    </div>
  );

  if (moi && !moi.connecte) {
    return (
      <main style={ecran}>
        <h1 style={titreEcran}>Paramètres</h1>
        <div style={vide}>
          <b style={{ fontFamily: SERIF, color: NAVY, fontSize: 18, display: "block", marginBottom: 8 }}>
            Connectez-vous</b>
          <p>Votre profil, vos informations personnelles et vos préférences
            apparaîtront ici après connexion.</p>
          <a href="/connexion" style={btnNavy}>Se connecter</a>
        </div>
        {groupe("Préférences", <>
          {ligne("🌐", "Langue", undefined,
            <span style={{ marginLeft: "auto", color: MUTED, fontSize: 14 }}>Français</span>)}
          {ligne("☀", "Thème", undefined,
            <span style={{ marginLeft: "auto", color: MUTED, fontSize: 14 }}>Clair</span>)}
        </>)}
      </main>
    );
  }
  if (!moi) {
    return (
      <main style={ecran}>
        <h1 style={titreEcran}>Paramètres</h1>
        <p style={{ ...note, textAlign: "center", padding: "34px 0" }}>
          Chargement de votre profil…</p>
      </main>
    );
  }

  const statut = moi.estAdmin ? "Propriétaire" : moi.vip ? "Membre VIP certifié"
    : moi.certifie ? "Membre certifié" : "Étudiant";
  const notifications = [
    ...(moi.paiements ?? []).filter((p) => p.statut === "paid").map((p) => ({
      titre: "Paiement confirmé",
      corps: `${Number(p.montant).toLocaleString("fr-FR")} FCFA confirmés par SasPay : vos salles sont ouvertes.`,
      date: p.created_at,
    })),
    ...(moi.certificats ?? []).map((c) => ({
      titre: "Certificat émis",
      corps: `${c.formation} — numéro ${c.numero}.`,
      date: c.created_at,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const avatarProfil = photo
    ? <img src={photo} alt="" style={{ ...avatar, objectFit: "cover", padding: 0 }} />
    : <span style={avatar} aria-hidden="true">
        {(moi.nom || "H").trim().charAt(0).toUpperCase()}</span>;

  async function changerMdp() {
    setMsg("");
    if (mdp.length < 8) { setMsg("8 caractères minimum."); return; }
    if (mdp !== mdp2) { setMsg("Les deux mots de passe ne correspondent pas."); return; }
    const sb = supabaseBrowser();
    if (!sb) {
      setMsg("Vous êtes connecté par code d'accès : ce compte n'a pas de mot de passe.");
      return;
    }
    setBusy(true);
    const { data } = await sb.auth.getSession().catch(() => ({ data: { session: null } }));
    if (!data.session) {
      setBusy(false);
      setMsg("Session par code d'accès : ce compte n'a pas de mot de passe à changer.");
      return;
    }
    const { error } = await sb.auth.updateUser({ password: mdp });
    setBusy(false);
    setMsg(error
      ? "Changement refusé par le serveur. Réessayez."
      : "Mot de passe changé. Utilisez-le à votre prochaine connexion.");
    if (!error) { setMdp(""); setMdp2(""); }
  }

  function choisirPhoto(fichier: File) {
    const lecteur = new FileReader();
    lecteur.onload = () => {
      const img = new Image();
      img.onload = () => {
        const cote = Math.min(img.width, img.height);
        const taille = Math.min(cote, 512);
        const c = document.createElement("canvas");
        c.width = taille; c.height = taille;
        c.getContext("2d")?.drawImage(
          img, (img.width - cote) / 2, (img.height - cote) / 2, cote, cote,
          0, 0, taille, taille);
        const data = c.toDataURL("image/jpeg", 0.85);
        setPhoto(data);
        try { localStorage.setItem("hicfnd-photo", data); } catch { /* plein */ }
      };
      img.src = String(lecteur.result);
    };
    lecteur.readAsDataURL(fichier);
  }

  return (
    <main style={ecran}>
      <h1 style={titreEcran}>Paramètres</h1>
      <button type="button" onClick={() => setFeuille("infos")} style={{
        display: "flex", gap: 15, alignItems: "center", width: "100%", textAlign: "left",
        background: "none", border: 0, borderBottom: `1px solid ${LINE}`,
        padding: "8px 0 18px", cursor: "pointer",
      }}>
        {avatarProfil}
        <span>
          <b style={{ color: NAVY, fontSize: 18, display: "block" }}>
            {moi.nom || "Membre HICFND"}</b>
          <small style={{ color: MUTED }}>
            {moi.email || "Session par code d'accès"} · {statut}</small>
        </span>
        <span style={{ marginLeft: "auto", color: MUTED, fontSize: 20 }}>›</span>
      </button>

      {groupe("Compte", <>
        {ligne("👤", "Informations personnelles", () => setFeuille("infos"))}
        {ligne("🔒", "Changer le mot de passe", () => { setMsg(""); setFeuille("mdp"); })}
        {ligne("🖼", "Photo de profil", () => setFeuille("photo"))}
      </>)}
      {groupe("Préférences", <>
        {ligne("🔔", "Notifications", () => setFeuille("notifs"),
          <span aria-hidden="true" style={{
            marginLeft: "auto", width: 52, height: 30, borderRadius: 99, flex: "none",
            background: notifs ? NAVY : "#ddd0ab", position: "relative", display: "inline-block",
          }}>
            <i style={{
              position: "absolute", top: 3, left: notifs ? 25 : 3, width: 24, height: 24,
              borderRadius: "50%", background: "#fff", transition: "left .2s",
              boxShadow: "0 2px 6px rgba(0,0,0,.2)",
            }} />
          </span>)}
        {ligne("🌐", "Langue", undefined,
          <span style={{ marginLeft: "auto", color: MUTED, fontSize: 14 }}>Français</span>)}
        {ligne("☀", "Thème", undefined,
          <span style={{ marginLeft: "auto", color: MUTED, fontSize: 14 }}>Clair</span>)}
      </>)}
      {moi.estAdmin && groupe("Propriétaire", <>
        <a href="/gestion" style={{
          display: "flex", gap: 14, alignItems: "center", padding: "17px 2px",
          borderBottom: "1px solid #f0e7d2", fontSize: 15.5, color: "#1a2340",
          textDecoration: "none",
        }}>
          <span aria-hidden="true" style={{ color: GOLD2, fontSize: 19, width: 24, textAlign: "center" }}>🛡</span>
          <span>Gestion propriétaire</span>
          <span style={{ marginLeft: "auto", color: MUTED }}>›</span>
        </a>
      </>)}
      <p style={{ margin: "28px 0 10px" }}>
        <button type="button" onClick={deconnexion} style={btnBlanc}>Déconnexion</button>
      </p>
      <p style={{ ...note, textAlign: "center" }}>
        HICFND ACADEMIA<br />
        Haute Institut de Commerce, de Formation Numérique et Digital</p>

      {feuille === "infos" && (
        <Feuille titre="Informations personnelles" fermer={() => setFeuille(null)}>
          <dl style={{ margin: 0 }}>
            {[
              ["Nom", moi.nom || "—"],
              ["E-mail", moi.email || "Session par code d'accès"],
              ["Statut", statut],
              ["Formations accessibles", String((moi.formations ?? []).length)],
              ["Certificats", String((moi.certificats ?? []).length)],
              ["Paiements enregistrés", String((moi.paiements ?? []).length)],
            ].map(([k, v]) => (
              <div key={k} style={{
                display: "flex", justifyContent: "space-between", gap: 16,
                padding: "12px 0", borderBottom: "1px solid #f0e7d2",
              }}>
                <dt style={{ color: MUTED, fontSize: 14 }}>{k}</dt>
                <dd style={{ margin: 0, fontWeight: 700, color: NAVY, textAlign: "right", wordBreak: "break-word" }}>
                  {v}</dd>
              </div>
            ))}
          </dl>
          {(moi.certificats ?? []).length > 0 && (
            <>
              <h3 style={{ fontFamily: SERIF, color: NAVY }}>Mes certificats</h3>
              {(moi.certificats ?? []).map((c) => (
                <div key={c.numero} style={carte}>
                  <b style={{ color: NAVY }}>{c.formation}</b>
                  <div style={note}>
                    Numéro {c.numero} · {c.statut} ·{" "}
                    {fmtDate(c.created_at, { day: "numeric", month: "long", year: "numeric" })}
                  </div>
                </div>
              ))}
            </>
          )}
          <p style={note}>Pour corriger votre nom ou votre e-mail, écrivez à l&apos;équipe
            depuis le Support du Chat : elle mettra votre profil à jour.</p>
        </Feuille>
      )}
      {feuille === "mdp" && (
        <Feuille titre="Changer le mot de passe" fermer={() => setFeuille(null)}>
          {msg && (
            <div role="status" style={{
              borderRadius: 12, padding: "13px 15px", fontSize: 14.5, margin: "0 0 14px",
              background: msg.startsWith("Mot de passe changé") ? "#eaf6ec" : "#fdecea",
              color: msg.startsWith("Mot de passe changé") ? "#14532d" : "#7c1d14",
            }}>{msg}</div>
          )}
          {([["Nouveau mot de passe", mdp, setMdp],
             ["Confirmer le nouveau mot de passe", mdp2, setMdp2]] as const).map(
            ([label, valeur, setter]) => (
              <div key={label} style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: NAVY, marginBottom: 6 }}>
                  {label}</label>
                <input type="password" autoComplete="new-password" value={valeur}
                  onChange={(e) => setter(e.target.value)}
                  placeholder="8 caractères minimum"
                  style={{
                    width: "100%", border: `1.5px solid ${LINE}`, borderRadius: 12,
                    padding: "14px 15px", fontSize: 16, background: "#fff",
                    boxSizing: "border-box",
                  }} />
              </div>
            ))}
          <button type="button" disabled={busy} onClick={changerMdp} style={btnNavy}>
            {busy ? "Changement…" : "Changer le mot de passe"}</button>
        </Feuille>
      )}
      {feuille === "photo" && (
        <Feuille titre="Photo de profil" fermer={() => setFeuille(null)}>
          <div style={{ textAlign: "center", margin: "8px 0 18px" }}>
            {photo
              ? <img src={photo} alt="" style={{ ...avatar, width: 96, height: 96, objectFit: "cover", padding: 0 }} />
              : <span style={{ ...avatar, width: 96, height: 96, fontSize: 38, display: "inline-grid" }}>
                  {(moi.nom || "H").trim().charAt(0).toUpperCase()}</span>}
          </div>
          <p style={note}>Choisissez une photo : elle s&apos;affichera dans cette
            application, sur votre profil et vos paramètres.</p>
          <label htmlFor="photo-fichier" style={{ ...btnNavy, cursor: "pointer" }}>
            Choisir une photo</label>
          <input id="photo-fichier" type="file" accept="image/*" style={{ display: "none" }}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) choisirPhoto(f); }} />
          {photo && (
            <p style={{ margin: "12px 0 0" }}>
              <button type="button" style={btnBlanc} onClick={() => {
                setPhoto("");
                try { localStorage.removeItem("hicfnd-photo"); } catch { /* ignore */ }
              }}>Retirer la photo</button>
            </p>
          )}
        </Feuille>
      )}
      {feuille === "notifs" && (
        <Feuille titre="Notifications" fermer={() => setFeuille(null)}>
          <p style={note}>Événements réels de votre compte : paiements confirmés et
            certificats émis.</p>
          <button type="button" style={btnBlanc} onClick={() => {
            const suivant = !notifs;
            setNotifs(suivant);
            try { localStorage.setItem("hicfnd-notifs", suivant ? "1" : "0"); }
            catch { /* stockage plein */ }
          }}>
            Notifications dans l&apos;application : {notifs ? "activées" : "désactivées"}
          </button>
          <div style={{ marginTop: 16 }}>
            {notifications.length ? notifications.map((n, i) => (
              <div key={i} style={carte}>
                <b style={{ color: NAVY }}>{n.titre}</b>
                <p style={{ ...note, margin: "5px 0" }}>{n.corps}</p>
                <small style={note}>
                  {fmtDate(n.date, { day: "numeric", month: "long", year: "numeric" })}</small>
              </div>
            )) : (
              <div style={vide}>
                <b style={{ fontFamily: SERIF, color: NAVY, fontSize: 18, display: "block", marginBottom: 8 }}>
                  Aucune notification</b>
                <p>Vos paiements confirmés et certificats apparaîtront ici.</p>
              </div>
            )}
          </div>
          <span style={{ display: "none", borderColor: GOLD }} />
        </Feuille>
      )}
    </main>
  );
}
