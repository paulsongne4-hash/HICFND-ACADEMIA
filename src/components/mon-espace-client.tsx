"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui";
import { supabaseBrowser } from "@/lib/supabase-browser";

type Moi = {
  connecte: boolean; nom?: string; email?: string; estAdmin?: boolean;
  certifie?: boolean; vip?: boolean; proprietaire?: boolean;
  formations?: { slug: string; titre: string }[];
};

export function MonEspaceClient() {
  const [moi, setMoi] = useState<Moi | null>(null);
  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json()).then(setMoi)
      .catch(() => setMoi({ connecte: false }));
  }, []);

  async function deconnexion() {
    try { await supabaseBrowser()?.auth.signOut(); } catch { /* déjà fermée */ }
    await fetch("/api/auth/deconnexion", { method: "POST" }).catch(() => undefined);
    window.location.href = "/";
  }

  if (!moi) return <section className="panel"><p className="note">Chargement de votre espace…</p></section>;
  if (!moi.connecte) {
    return (
      <section className="panel">
        <h2>Mes formations</h2>
        <div className="empty">
          Connectez-vous pour voir vos formations, votre progression et vos
          certificats vérifiables par leur numéro unique.
          <p><a className="btn btn-navy" href="/connexion" style={{ width: "auto" }}>Se connecter</a></p>
          <p style={{ margin: 0 }}>Pas encore membre ? <a href="/inscription"><b>Rejoindre l&apos;académie</b></a></p>
        </div>
      </section>
    );
  }
  const formations = moi.formations ?? [];
  return (
    <>
      <div className="stats">
        <div className="stat"><b>{formations.length}</b><span>Formations actives</span></div>
        <div className="stat"><b>{moi.proprietaire ? "Propriétaire" : moi.vip ? "VIP" : "Membre"}</b><span>Statut</span></div>
        <div className="stat"><b>{moi.certifie ? "Oui" : "—"}</b><span>Membre certifié</span></div>
        <div className="stat"><b>—</b><span>Prochains cours en direct</span></div>
      </div>
      <section className="panel">
        <h2>Bienvenue{moi.nom ? `, ${moi.nom}` : ""}</h2>
        <p className="note">{moi.email ?? "Session par code d'accès"}</p>
        <h3>{moi.proprietaire ? "Toutes les formations et toutes les salles" : "Mes formations"}</h3>
        {formations.length ? (
          <ul className="room-list">
            {formations.map((f) => (
              <li key={f.slug}>
                <a href={`/salles/${f.slug}`}>
                  <Icon name="book" size={18} /> Entrer dans la salle {f.titre} →
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty">
            Aucune formation ouverte pour le moment.
            <p><a className="btn btn-navy" href="/choisir" style={{ width: "auto" }}>Choisir mes formations</a></p>
          </div>
        )}
        <p className="note"><a href="/chat"><b>Chat communautaire</b></a> ·{" "}
          <a href="/formations"><b>Catalogue des formations</b></a></p>
        {moi.estAdmin && (
          <p><a className="btn btn-gold" href="/gestion" style={{ width: "auto" }}>
            Gestion de l&apos;académie</a></p>
        )}
        <p><button type="button" className="btn btn-google" style={{ width: "auto" }}
          onClick={deconnexion}>Déconnexion</button></p>
      </section>
    </>
  );
}
