"use client";
import { useEffect, useState } from "react";
import { ChatClient } from "@/components/chat-client";
import { useMe } from "@/components/me-client";
import { apiFetch } from "@/lib/app-api";
import {
  NAVY, MUTED, SERIF, ecran, titreEcran, vide, btnNavy, avatar,
  onglets, onglet,
} from "@/components/app-ecrans-style";

// Écran Chat de l'application (maquette lot B) : Messages / Groupes /
// Support, conversations réelles du chat universel (aperçu du dernier
// message), bouton +. L'ouverture d'une conversation réutilise le
// ChatClient existant sur le salon réel.
const CANAUX = [
  { slug: "annonces", nom: "Équipe HICFND", description: "Annonces officielles de l'académie", groupe: "messages" },
  { slug: "general", nom: "Discussion générale", description: "Échanges entre membres", groupe: "messages" },
  { slug: "opportunites", nom: "Opportunités et business", description: "Idées et retours d'expérience", groupe: "messages" },
  { slug: "entraide", nom: "Support HICFND", description: "Entraide et questions à l'équipe", groupe: "support" },
] as const;

type Apercu = {
  slug: string; nom: string; description: string;
  dernier?: { auteur: string; texte: string; created_at: string; moi?: boolean };
  erreur?: string;
};

const heureCourte = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const jour = (x: Date) => x.toLocaleDateString("fr-FR", { timeZone: "Africa/Lome" });
  if (jour(d) === jour(new Date()))
    return d.toLocaleTimeString("fr-FR", { timeZone: "Africa/Lome", hour: "2-digit", minute: "2-digit" });
  if (jour(d) === jour(new Date(Date.now() - 86400000))) return "Hier";
  return d.toLocaleDateString("fr-FR", { timeZone: "Africa/Lome", day: "numeric", month: "short" });
};

export default function AppChat() {
  const moi = useMe();
  const [tab, setTab] = useState<"messages" | "groupes" | "support">("messages");
  const [apercus, setApercus] = useState<Apercu[] | null>(null);
  const [conversation, setConversation] = useState<{ slug: string; nom: string } | null>(null);
  const [nouvelle, setNouvelle] = useState(false);

  useEffect(() => {
    if (!moi?.connecte || conversation) return;
    let vivant = true;
    const canaux = tab === "groupes"
      ? (moi.formations ?? []).map((f) => ({
          slug: f.slug, nom: f.titre, description: "Groupe de la formation",
        }))
      : CANAUX.filter((c) => c.groupe === tab)
          .map((c) => ({ slug: c.slug, nom: c.nom, description: c.description }));
    setApercus(null);
    Promise.all(canaux.map(async (c): Promise<Apercu> => {
      try {
        const r = await apiFetch(`/api/chat?salon=${encodeURIComponent(c.slug)}`);
        const d = await r.json().catch(() => ({}));
        if (!r.ok) return { ...c, erreur: d.error || "" };
        const messages = d.messages ?? [];
        return { ...c, dernier: messages[messages.length - 1] };
      } catch {
        return { ...c, erreur: "Connexion lente : réessayez." };
      }
    })).then((liste) => { if (vivant) setApercus(liste); });
    return () => { vivant = false; };
  }, [moi, tab, conversation]);

  if (conversation) {
    return (
      <main style={ecran}>
        <button type="button" onClick={() => setConversation(null)}
          style={{ background: "none", border: 0, color: NAVY, fontWeight: 800, fontSize: 15, padding: "6px 0" }}>
          ← Chat</button>
        <h1 style={{ ...titreEcran, fontSize: 25 }}>{conversation.nom}</h1>
        <ChatClient salonFixe={conversation.slug} titreFixe={conversation.nom} />
      </main>
    );
  }

  const ligne = (c: Apercu) => (
    <button key={c.slug} type="button"
      onClick={() => { setNouvelle(false); setConversation({ slug: c.slug, nom: c.nom }); }}
      style={{
        display: "flex", gap: 14, alignItems: "center", width: "100%", textAlign: "left",
        background: "none", border: 0, borderBottom: "1px solid #f0e7d2",
        padding: "15px 2px", cursor: "pointer",
      }}>
      <span style={avatar} aria-hidden="true">{(c.nom.trim().charAt(0) || "H").toUpperCase()}</span>
      <span style={{ minWidth: 0 }}>
        <b style={{ color: NAVY, display: "block", fontSize: 16 }}>{c.nom}</b>
        <small style={{
          color: MUTED, fontSize: 13.5, display: "block", whiteSpace: "nowrap",
          overflow: "hidden", textOverflow: "ellipsis", maxWidth: "58vw",
        }}>
          {c.dernier
            ? `${c.dernier.moi ? "Vous : " : `${c.dernier.auteur} : `}${c.dernier.texte}`
            : c.erreur || c.description}
        </small>
      </span>
      <span style={{ marginLeft: "auto", flex: "none", color: MUTED, fontSize: 12.5 }}>
        {c.dernier ? heureCourte(c.dernier.created_at) : ""}
      </span>
    </button>
  );

  return (
    <main style={ecran}>
      <h1 style={titreEcran}>Chat</h1>
      {moi && !moi.connecte ? (
        <div style={vide}>
          <b style={{ fontFamily: SERIF, color: NAVY, fontSize: 18, display: "block", marginBottom: 8 }}>
            Chat réservé aux membres</b>
          <p>Connectez-vous pour discuter avec l&apos;équipe HICFND, les autres élèves
            et les groupes de vos formations.</p>
          <a href="/connexion" style={btnNavy}>Se connecter</a>
        </div>
      ) : (
        <>
          <div style={onglets} role="tablist">
            {([["messages", "Messages"], ["groupes", "Groupes"], ["support", "Support"]] as const)
              .map(([id, label]) => (
                <button key={id} type="button" style={onglet(tab === id)}
                  onClick={() => setTab(id)}>{label}</button>
              ))}
          </div>
          {apercus === null ? (
            <p style={{ color: MUTED, textAlign: "center", padding: "34px 0" }}>
              Chargement des conversations…</p>
          ) : apercus.length ? apercus.map(ligne) : (
            <div style={vide}>
              <b style={{ fontFamily: SERIF, color: NAVY, fontSize: 18, display: "block", marginBottom: 8 }}>
                Aucun groupe pour le moment</b>
              <p>Les groupes de discussion de vos formations apparaîtront ici après
                votre inscription à une formation.</p>
              <a href="/app?vue=formation" style={btnNavy}>Voir les formations</a>
            </div>
          )}
          {nouvelle && (
            <div style={{
              position: "fixed", inset: 0, background: "rgba(7,22,51,.55)", zIndex: 80,
              display: "flex", alignItems: "flex-end",
            }} onClick={() => setNouvelle(false)}>
              <div role="dialog" aria-label="Nouvelle discussion" onClick={(e) => e.stopPropagation()}
                style={{
                  background: "#fbf7ee", width: "100%", maxHeight: "92dvh", overflowY: "auto",
                  borderRadius: "24px 24px 0 0", padding: "22px 22px 28px",
                  maxWidth: 640, margin: "0 auto", boxSizing: "border-box",
                }}>
                <h2 style={{ fontFamily: SERIF, color: NAVY, margin: "4px 0 10px", fontSize: 24 }}>
                  Nouvelle discussion</h2>
                <p style={{ color: MUTED, fontSize: 14, lineHeight: 1.6 }}>
                  Choisissez où écrire : l&apos;équipe et la communauté vous répondent
                  dans ces discussions réelles de l&apos;académie.</p>
                {CANAUX.map((c) => ligne({
                  slug: c.slug, nom: c.nom, description: c.description,
                }))}
                {(moi?.formations ?? []).map((f) => ligne({
                  slug: f.slug, nom: f.titre, description: "Groupe de la formation",
                }))}
              </div>
            </div>
          )}
          <button type="button" aria-label="Nouvelle discussion" onClick={() => setNouvelle(true)}
            style={{
              position: "fixed", right: 20, zIndex: 40,
              bottom: "calc(104px + env(safe-area-inset-bottom))",
              width: 58, height: 58, borderRadius: 16, border: 0, color: "#f0d98c",
              fontSize: 30, cursor: "pointer",
              background: "linear-gradient(150deg,#122a5c,#071633)",
              boxShadow: "0 12px 26px rgba(7,22,51,.35)",
            }}>+</button>
        </>
      )}
    </main>
  );
}
