"use client";
import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/ui";
import { useMe } from "@/components/me-client";

const CHANNELS = [
  ["general", "général"],
  ["marketing-digital", "marketing-digital"],
  ["intelligence-artificielle", "intelligence-artificielle"],
  ["videos-ia", "vidéos-ia"],
  ["affiches-ia", "affiches-ia"],
  ["pinduoduo", "pinduoduo"],
  ["annonces", "annonces"],
  ["entraide", "entraide"],
] as const;

type Message = { id: string; auteur: string; texte: string; created_at: string };

export function ChatClient() {
  const moi = useMe();
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [sansAcces, setSansAcces] = useState(false);
  const [salon, setSalon] = useState<string>("general");
  const [messages, setMessages] = useState<Message[]>([]);
  const [texte, setTexte] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const charger = useCallback(async (s: string) => {
    try {
      const r = await fetch(`/api/chat?salon=${s}`, { cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) { setConnecte(false); return; }
      if (r.status === 403 && d.sansAcces) { setConnecte(true); setSansAcces(true); setMsg(d.error); return; }
      setConnecte(true);
      if (!r.ok) { setMsg(d.error || "Chat momentanément indisponible."); setMessages([]); return; }
      setMsg("");
      setMessages(d.messages ?? []);
    } catch {
      setMsg("Connexion lente : impossible de charger le chat, réessayez.");
    }
  }, []);

  useEffect(() => {
    if (!moi) return;
    if (!moi.connecte) { setConnecte(false); return; }
    charger(salon);
  }, [salon, charger, moi]);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!texte.trim() || busy) return;
    setBusy(true);
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ salon, texte: texte.trim() }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setMsg(d.error || "Message non envoyé, réessayez."); return; }
      setTexte("");
      setMsg("");
      await charger(salon);
    } catch {
      setMsg("Message non envoyé (réseau lent), réessayez.");
    } finally { setBusy(false); }
  }

  return (
    <div className="chat-layout">
      <aside className="channels">
        <h3>Salons de discussion</h3>
        {CHANNELS.map(([slug, label]) => (
          <button
            key={slug}
            type="button"
            className={"chan" + (salon === slug ? " on" : "")}
            onClick={() => setSalon(slug)}
            aria-pressed={salon === slug}
          >
            <span className="hash">#</span> {label}
          </button>
        ))}
      </aside>
      <div className="chat-main">
        <h3># {CHANNELS.find(([s]) => s === salon)?.[1] ?? salon}</h3>
        <p className="note" style={{ margin: 0 }}>
          Discussion de la communauté HICFND ACADEMIA
        </p>
        {sansAcces ? (
          <div className="chat-lock">
            <div className="ic"><Icon name="chat" size={30} /></div>
            <p>Le chat communautaire est réservé aux membres ayant au moins
              une formation. Choisissez une formation ou un pack pour
              rejoindre la communauté.</p>
            <p><a className="btn btn-navy" href="/choisir">Choisir une formation</a></p>
          </div>
        ) : connecte === false ? (
          <div className="chat-lock">
            <div className="ic"><Icon name="chat" size={30} /></div>
            <p>Connectez-vous pour rejoindre la discussion avec
              l&apos;administration et les membres de l&apos;académie.</p>
            <p><a className="btn btn-navy" href="/connexion">Se connecter</a></p>
            <p>Pas encore membre ? <a href="/inscription"><b>Rejoindre l&apos;académie</b></a></p>
          </div>
        ) : (
          <>
            <div className="chat-msgs" aria-live="polite">
              {messages.length === 0 && !msg && (
                <p className="note">Aucun message pour le moment. Écrivez le premier !</p>
              )}
              {messages.map((m) => (
                <div key={m.id} className="chat-msg">
                  <span className="chat-avatar" aria-hidden="true">
                    {m.auteur.trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="chat-msg-body">
                    <b>{m.auteur}</b>{" "}
                    <small>{new Date(m.created_at).toLocaleString("fr-FR")}</small>
                    <p>{m.texte}</p>
                  </div>
                </div>
              ))}
            </div>
            {msg && <p className="auth-msg" role="status">{msg}</p>}
            <form className="chat-form" onSubmit={envoyer}>
              <label className="sr-only" htmlFor="chat-texte">Votre message</label>
              <input
                id="chat-texte"
                value={texte}
                onChange={(e) => setTexte(e.target.value)}
                placeholder="Écrivez votre message…"
                maxLength={2000}
              />
              <button type="submit" className="btn btn-navy btn-sm" disabled={busy}>
                {busy ? "Envoi…" : "Envoyer"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
