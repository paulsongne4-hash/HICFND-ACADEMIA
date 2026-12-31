"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui";
import { useMe } from "@/components/me-client";
import { FORMATIONS } from "@/lib/config";

// Canaux exacts de l'artefact approuvé + canaux des formations
// (noms propres, jamais les slugs techniques).
const CANAUX: { slug: string; nom: string; description: string; adminSeul?: boolean }[] = [
  { slug: "annonces", nom: "Annonces officielles", description: "Les annonces officielles de l'équipe de l'académie.", adminSeul: true },
  { slug: "general", nom: "Discussion générale", description: "Échanges libres entre membres de l'académie." },
  { slug: "entraide", nom: "Entraide et questions", description: "Posez vos questions, aidez les autres membres." },
  { slug: "opportunites", nom: "Opportunités et business", description: "Idées, opportunités numériques et retours d'expérience." },
];

type Message = {
  id: string; auteur: string; texte: string; created_at: string;
  pinned?: boolean; reply_auteur?: string | null; reply_texte?: string | null;
  moi?: boolean;
  badges?: { admin?: boolean; vip?: boolean; certifie?: boolean };
};

const chip = (fond: string, couleur: string): React.CSSProperties => ({
  background: fond, color: couleur, borderRadius: 999, padding: "2px 9px",
  fontSize: 11, fontWeight: 800, whiteSpace: "nowrap",
});
const actionBtn: React.CSSProperties = {
  background: "none", border: 0, cursor: "pointer", font: "inherit",
  fontSize: 12.5, fontWeight: 700, color: "#4c5a75", padding: "2px 6px",
  borderRadius: 999, width: "auto",
};

export function ChatClient({
  salonFixe,
  titreFixe,
}: {
  salonFixe?: string;
  titreFixe?: string;
} = {}) {
  const moi = useMe();
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [banni, setBanni] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [salon, setSalon] = useState<string>(salonFixe ?? "general");
  const [messages, setMessages] = useState<Message[]>([]);
  const [texte, setTexte] = useState("");
  const [reponseA, setReponseA] = useState<Message | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const salonRef = useRef(salon);
  salonRef.current = salon;

  const charger = useCallback(async (s: string, silencieux = false) => {
    try {
      const r = await fetch(`/api/chat?salon=${encodeURIComponent(s)}`, { cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      if (salonRef.current !== s) return;
      if (r.status === 401) { setConnecte(false); return; }
      if (r.status === 403 && d.banni) { setConnecte(true); setBanni(true); setMsg(d.error); return; }
      setConnecte(true);
      setAdmin(!!d.admin);
      if (!r.ok) {
        if (!silencieux) { setMsg(d.error || "Chat momentanément indisponible."); setMessages([]); }
        return;
      }
      if (!silencieux) setMsg("");
      setMessages(d.messages ?? []);
    } catch {
      if (!silencieux) setMsg("Connexion lente : impossible de charger le chat, réessayez.");
    }
  }, []);

  useEffect(() => {
    if (!moi) return;
    if (!moi.connecte) { setConnecte(false); return; }
    setReponseA(null);
    void charger(salon);
    const t = setInterval(() => void charger(salon, true), 8000);
    return () => clearInterval(t);
  }, [salon, charger, moi]);

  async function poster(corps: Record<string, unknown>): Promise<boolean> {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corps),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setMsg(d.error || "Action refusée par le serveur."); return false; }
    setMsg(d.avertissement || "");
    return true;
  }

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!texte.trim() || busy) return;
    setBusy(true);
    try {
      const ok = await poster({
        salon, texte: texte.trim(), reply_to: reponseA?.id ?? null,
      });
      if (ok) { setTexte(""); setReponseA(null); await charger(salon, true); }
    } catch {
      setMsg("Message non envoyé (réseau lent), réessayez.");
    } finally { setBusy(false); }
  }

  async function agir(corps: Record<string, unknown>, succes?: string) {
    try {
      if (await poster(corps)) {
        if (succes) setMsg(succes);
        await charger(salon, true);
      }
    } catch {
      setMsg("Action non transmise (réseau lent), réessayez.");
    }
  }

  const canalActuel = CANAUX.find((c) => c.slug === salon);
  const formationActuelle = FORMATIONS.find((f) => f.slug === salon);
  const titre = titreFixe ?? canalActuel?.nom ?? formationActuelle?.titre ?? salon;
  const description = salonFixe
    ? "Étudiants de la formation · équipe de l'académie"
    : canalActuel?.description ??
      `Discussion des élèves autour de la formation ${formationActuelle?.titre ?? ""}.`;
  const peutEcrire = !canalActuel?.adminSeul || admin;
  const epingles = messages.filter((m) => m.pinned);

  const boutonCanal = (slug: string, nom: string, desc?: string) => (
    <button
      key={slug}
      type="button"
      className={"chan" + (salon === slug ? " on" : "")}
      onClick={() => setSalon(slug)}
      aria-pressed={salon === slug}
    >
      <span className="hash">#</span>{" "}
      <span>
        {nom}
        {desc && (
          <small style={{ display: "block", fontWeight: 500, opacity: 0.75 }}>{desc}</small>
        )}
      </span>
    </button>
  );

  return (
    <div className="chat-layout" style={salonFixe ? { gridTemplateColumns: "1fr" } : undefined}>
      {!salonFixe && (
        <aside className="channels">
          <h3>Salles de discussion</h3>
          {CANAUX.map((c) => boutonCanal(c.slug, c.nom, c.description))}
          <h3 style={{ marginTop: 18 }}>Canaux des formations</h3>
          {FORMATIONS.map((f) => boutonCanal(f.slug, f.titre))}
        </aside>
      )}
      <div className="chat-main">
        <h3># {titre}</h3>
        <p className="note" style={{ margin: 0 }}>{description}</p>
        {banni ? (
          <div className="chat-lock">
            <div className="ic"><Icon name="chat" size={30} /></div>
            <p>Votre compte est suspendu : l&apos;accès au chat universel
              vous est refusé. Contactez l&apos;administration de
              l&apos;académie.</p>
          </div>
        ) : connecte === false ? (
          <div className="chat-lock">
            <div className="ic"><Icon name="chat" size={30} /></div>
            <p>Le chat universel est ouvert à tout élève inscrit.
              Connectez-vous pour rejoindre la discussion avec
              l&apos;administration et les élèves de l&apos;académie.</p>
            <p><a className="btn btn-navy" href="/connexion">Se connecter</a></p>
            <p>Pas encore membre ? <a href="/inscription"><b>Rejoindre l&apos;académie</b></a></p>
          </div>
        ) : (
          <>
            {epingles.length > 0 && (
              <div style={{
                background: "#fdf6e0", border: "1px solid #f0e3b2",
                borderRadius: 12, padding: "10px 14px", marginTop: 14,
                display: "grid", gap: 6,
              }}>
                {epingles.map((m) => (
                  <p key={m.id} style={{ margin: 0, fontSize: 14, color: "#7a5f10" }}>
                    📌 <b>{m.auteur} :</b> {m.texte}
                  </p>
                ))}
              </div>
            )}
            <div className="chat-msgs" aria-live="polite">
              {messages.length === 0 && !msg && (
                <p className="note">
                  {salonFixe
                    ? "Aucun message dans cette salle pour le moment. Posez votre première question à l'équipe de l'académie."
                    : "Aucun message dans ce canal pour le moment. Lancez la discussion !"}
                </p>
              )}
              {messages.map((m) => (
                <div key={m.id} className="chat-msg">
                  <span className="chat-avatar" aria-hidden="true">
                    {m.auteur.trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="chat-msg-body">
                    <b>{m.auteur}</b>{" "}
                    {m.badges?.admin && <span style={chip("#fdf6e0", "#7a5f10")}>Administration</span>}{" "}
                    {m.badges?.vip && <span style={chip("#f6e3a1", "#231a02")}>♛ VIP</span>}{" "}
                    {m.badges?.certifie && <span style={chip("#0a2456", "#f3d97e")}>Membre certifié</span>}{" "}
                    <small>{new Date(m.created_at).toLocaleString("fr-FR")}</small>
                    {m.pinned && <small> · 📌 épinglé</small>}
                    {m.reply_texte && (
                      <p style={{
                        borderLeft: "3px solid #b8912a", paddingLeft: 10,
                        fontSize: 13, color: "#4c5a75", margin: "4px 0",
                      }}>
                        <b>{m.reply_auteur}</b> — {m.reply_texte}
                      </p>
                    )}
                    <p style={{ whiteSpace: "pre-wrap" }}>{m.texte}</p>
                    <div style={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                      <button type="button" style={actionBtn}
                        aria-label={`Répondre à ${m.auteur}`}
                        onClick={() => setReponseA(m)}>
                        ↩ Répondre
                      </button>
                      {admin && (
                        <button type="button" style={{ ...actionBtn, color: "#7a5f10" }}
                          aria-label={m.pinned ? "Désépingler le message" : "Épingler le message"}
                          onClick={() => void agir({ action: "epingler", id: m.id, epingle: !m.pinned })}>
                          📌 {m.pinned ? "Désépingler" : "Épingler"}
                        </button>
                      )}
                      {m.moi || admin ? (
                        <button type="button" style={{ ...actionBtn, color: "#b3261e" }}
                          aria-label="Supprimer le message"
                          onClick={() => {
                            if (window.confirm("Supprimer ce message ?")) {
                              void agir({ action: "supprimer", id: m.id });
                            }
                          }}>
                          Supprimer
                        </button>
                      ) : (
                        <button type="button" style={actionBtn}
                          aria-label="Signaler le message"
                          onClick={() => void agir(
                            { action: "signaler", id: m.id },
                            "Message signalé à l'équipe de l'académie. Merci.",
                          )}>
                          ⚑ Signaler
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {msg && <p className="auth-msg" role="status">{msg}</p>}
            {reponseA && (
              <p style={{
                background: "#edf1f8", borderRadius: 10, padding: "8px 12px",
                fontSize: 14, display: "flex", gap: 8, alignItems: "center",
              }}>
                <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  Réponse à <b>{reponseA.auteur}</b> : {reponseA.texte}
                </span>
                <button type="button" style={actionBtn} aria-label="Annuler la réponse"
                  onClick={() => setReponseA(null)}>✕</button>
              </p>
            )}
            {peutEcrire ? (
              <form className="chat-form" onSubmit={envoyer}>
                <label className="sr-only" htmlFor={`chat-texte-${salon}`}>Votre message</label>
                <input
                  id={`chat-texte-${salon}`}
                  value={texte}
                  onChange={(e) => setTexte(e.target.value)}
                  placeholder={salonFixe ? "Écrire à l'équipe de l'académie…" : `Écrire dans ${titre}…`}
                  maxLength={2000}
                />
                <button type="submit" className="btn btn-navy btn-sm" disabled={busy || !texte.trim()}>
                  {busy ? "Envoi…" : "Envoyer"}
                </button>
              </form>
            ) : (
              <p className="note" style={{ textAlign: "center" }}>
                Ce canal est réservé aux annonces officielles de l&apos;équipe de l&apos;académie.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
