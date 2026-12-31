"use client";
import { useEffect, useRef, useState } from "react";
import { useMe } from "@/components/me-client";
import { apiFetch } from "@/lib/app-api";
import { LOGO_IA } from "@/lib/logos";
import {
  NAVY, GOLD, MUTED, LINE, SERIF, ecran, titreEcran, note,
  saisie, champSaisie, btnEnvoi, bulle,
} from "@/components/app-ecrans-style";

// Écran Chat IA de l'application (maquette lot B) : salutation avec le
// prénom réel, suggestions, champ de saisie. Réponses du serveur
// /api/assistant, à partir de la base de connaissances officielle
// HICFND et des contenus publiés — jamais d'invention.
const SUGGESTIONS = [
  "Comment améliorer ma productivité ?",
  "Aide-moi avec ma formation",
  "Quels sont les prix des packs ?",
  "Comment commander en Chine avec Pinduoduo ?",
];

type Message = { de: "vous" | "ia"; texte: string; sources?: string[] };

export default function AppIA() {
  const moi = useMe();
  const [messages, setMessages] = useState<Message[]>([]);
  const [texte, setTexte] = useState("");
  const [busy, setBusy] = useState(false);
  const finRef = useRef<HTMLDivElement>(null);
  const prenom = (moi?.nom || "").trim().split(/\s+/)[0] || "";

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function poser(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    setTexte("");
    setBusy(true);
    setMessages((m) => [...m, { de: "vous", texte: q }]);
    try {
      const r = await apiFetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const d = await r.json().catch(() => ({}));
      setMessages((m) => [...m, {
        de: "ia",
        texte: r.ok && d.reponse
          ? d.reponse
          : d.error || "Je n'ai pas pu répondre pour le moment. Réessayez dans un instant.",
        sources: d.sources ?? [],
      }]);
    } catch {
      setMessages((m) => [...m, {
        de: "ia",
        texte: "Connexion au serveur impossible (réseau lent). Votre question n'a pas été perdue : réessayez.",
      }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={ecran}>
      <h1 style={titreEcran}>Chat IA</h1>
      {messages.length === 0 ? (
        <>
          <div style={{ textAlign: "center", padding: "10px 0 4px" }}>
            {/* Logo officiel de l'assistant IA HICFND, jamais redessiné. */}
            <img src={LOGO_IA} alt="Assistant IA HICFND" width={118} height={118}
              style={{
                borderRadius: "50%", objectFit: "cover", border: `3px solid ${GOLD}`,
                boxShadow: "0 12px 28px rgba(7,22,51,.18)",
              }} />
            <h2 style={{ fontFamily: SERIF, color: NAVY, fontSize: 24, margin: "14px 0 6px" }}>
              Bonjour{prenom ? `, ${prenom}` : ""} 👋<br />
              Je suis votre assistant IA.</h2>
            <p style={note}>Posez-moi vos questions sur vos formations, vos devoirs ou
              votre progression. Je réponds à partir de la base de connaissances
              officielle de HICFND, sans rien inventer.</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, margin: "18px 0" }}>
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => poser(s)} style={{
                textAlign: "left", background: "#fff", border: `1.5px solid ${LINE}`,
                color: NAVY, borderRadius: 14, padding: "14px 16px", fontSize: 15,
                fontWeight: 600, cursor: "pointer",
              }}>{s}</button>
            ))}
          </div>
        </>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingBottom: 76 }}>
          {messages.map((m, i) => (
            <div key={i} style={bulle(m.de === "vous")}>
              <b style={{ fontSize: 13, color: m.de === "vous" ? "#f0d98c" : "#b8912a", display: "block" }}>
                {m.de === "vous" ? "Vous" : "Assistant IA HICFND"}</b>
              <p style={{ margin: "3px 0", whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.5, fontSize: 15 }}>
                {m.texte}</p>
              {m.sources?.length ? (
                <small style={{ color: MUTED, fontSize: 11.5 }}>
                  Sources : {m.sources.join(" · ")}</small>
              ) : null}
            </div>
          ))}
          {busy && <p style={{ ...note, alignSelf: "flex-start" }}>L&apos;assistant réfléchit…</p>}
          <div ref={finRef} />
        </div>
      )}
      <div style={saisie}>
        <input value={texte} onChange={(e) => setTexte(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") void poser(texte); }}
          placeholder="Écrivez votre message…" maxLength={500}
          aria-label="Votre question" style={champSaisie} />
        <button type="button" aria-label="Envoyer" disabled={busy}
          onClick={() => poser(texte)} style={btnEnvoi}>➤</button>
      </div>
    </main>
  );
}
