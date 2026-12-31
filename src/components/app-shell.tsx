"use client";
import { useEffect, useState, type ReactNode } from "react";
import { AssistantFloat } from "@/components/assistant-float";
import { Icon, Crest } from "@/components/ui";
import { useMe, deconnexion } from "@/components/me-client";

// Shell applicatif (charte officielle) : sidebar bleu nuit, aucun
// header/footer marketing. Espace étudiant, chat, salles et gestion.
export type NavItem = { id: string; label: string; icon: string; href?: string };

// Onglets membre : les 13 exacts de l'artefact approuvé, dans son
// ordre (Ma progression / Notifications = vues du tableau de bord
// promues en onglets ; Choisir mes formations = page de choix réelle).
export const MEMBER_NAV: NavItem[] = [
  { id: "tableau-de-bord", label: "Tableau de bord", icon: "laptop", href: "/mon-espace" },
  { id: "mes-formations", label: "Mes formations", icon: "grad", href: "/mon-espace?vue=mes-formations" },
  { id: "salles", label: "Salles", icon: "book", href: "/mon-espace?vue=salles" },
  { id: "chat", label: "Chat universel", icon: "chat", href: "/chat" },
  { id: "seances-live", label: "Séances live", icon: "video", href: "/mon-espace?vue=seances-live" },
  { id: "certificats", label: "Certificats", icon: "award", href: "/mon-espace?vue=certificats" },
  { id: "parametres", label: "Paramètres", icon: "tools", href: "/mon-espace?vue=parametres" },
  { id: "choisir", label: "Choisir mes formations", icon: "cart", href: "/choisir" },
  { id: "bibliotheque", label: "Bibliothèque", icon: "layers", href: "/mon-espace?vue=bibliotheque" },
  { id: "paiements", label: "Paiements", icon: "box", href: "/mon-espace?vue=paiements" },
  { id: "assistance", label: "Assistance", icon: "megaphone", href: "/mon-espace?vue=assistance" },
  { id: "progression", label: "Ma progression", icon: "target", href: "/mon-espace?vue=progression" },
  { id: "notifications", label: "Notifications", icon: "spark", href: "/mon-espace?vue=notifications" },
];


// Application mobile SIMPLE (ordre propriétaire) : onglets essentiels
// uniquement quand l'app installée est ouverte (standalone / TWA).
// Le site web garde les 13 onglets approuvés, sans dilution.
export const APP_NAV: NavItem[] = [
  { id: "tableau-de-bord", label: "Tableau de bord", icon: "laptop", href: "/mon-espace" },
  { id: "mes-formations", label: "Formations", icon: "grad", href: "/mon-espace?vue=mes-formations" },
  { id: "salles", label: "Salles", icon: "book", href: "/mon-espace?vue=salles" },
  { id: "chat", label: "Chat universel", icon: "chat", href: "/chat" },
  { id: "seances-live", label: "Séances live", icon: "video", href: "/mon-espace?vue=seances-live" },
  { id: "certificats", label: "Certificats", icon: "award", href: "/mon-espace?vue=certificats" },
  { id: "parametres", label: "Paramètres", icon: "tools", href: "/mon-espace?vue=parametres" },
];

// Gestion propriétaire : les 13 exacts de l'artefact approuvé, dans
// son ordre (« Utilisateurs », jamais « Inscrits »). La publication de
// contenus de salles vit dans l'onglet Formations.
export const ADMIN_NAV: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: "laptop" },
  { id: "demandes", label: "Demandes d'inscription", icon: "box" },
  { id: "paiements", label: "Paiements", icon: "cart" },
  { id: "inscrire", label: "Inscrire une personne", icon: "pen" },
  { id: "utilisateurs", label: "Utilisateurs", icon: "users" },
  { id: "formations", label: "Formations", icon: "book" },
  { id: "packs", label: "Packs", icon: "layers" },
  { id: "seances-live", label: "Séances live", icon: "video" },
  { id: "moderation", label: "Modération", icon: "megaphone" },
  { id: "certificats", label: "Certificats", icon: "award" },
  { id: "parametres", label: "Paramètres", icon: "tools" },
  { id: "assistant-ia", label: "Assistant IA", icon: "cpu" },
  { id: "journal", label: "Sécurité & journal", icon: "shield" },
];

export function AppShell({
  variant, active, onNavigate, badges, children,
}: {
  variant: "member" | "admin";
  active: string;
  onNavigate?: (id: string) => void;
  // Pastilles compteurs RÉELS (demandes en attente, codes actifs…) :
  // affichées uniquement si > 0, jamais de chiffre inventé.
  badges?: Record<string, number>;
  children: ReactNode;
}) {
  const moi = useMe();
  const [modeApp, setModeApp] = useState(false);
  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
      document.referrer.startsWith("android-app://") ||
      // Application Android embarquée Capacitor (assets locaux).
      window.location.protocol === "capacitor:" ||
      (window.location.hostname === "localhost" &&
        window.location.protocol === "https:");
    if (standalone) sessionStorage.setItem("hicfnd-mode-app", "1");
    setModeApp(standalone || sessionStorage.getItem("hicfnd-mode-app") === "1");
  }, []);
  const nav = variant === "admin" ? ADMIN_NAV : modeApp ? APP_NAV : MEMBER_NAV;
  const initiale = (moi?.nom || moi?.email || "H").trim().charAt(0).toUpperCase();
  return (
    <div className={"app-shell" + (modeApp && variant === "member" ? " lota-app" : "")}>
      {/* Lot B : sidebar mobile en grille 2 colonnes comme l'artefact,
          y compris sous 420px (jamais un bloc 1 colonne). Style local
          préfixé pour ne pas dépendre de globals.css (lots parallèles). */}
      <style>{`@media(max-width:1023px){.lotb-nav{grid-template-columns:repeat(2,minmax(0,1fr))!important}.lotb-nav .app-nav-link{min-width:0}.lotb-nav .app-nav-link span:first-of-type{min-width:0;overflow-wrap:anywhere}}
        /* Mode application membre : la barre du bas 6 onglets de la
           maquette remplace la sidebar. Site web (13 onglets) et
           gestion propriétaire inchangés. */
        .lota-app .app-side{display:none!important}
        .lota-app .app-main{padding-bottom:calc(104px + env(safe-area-inset-bottom))!important}`}</style>
      <aside className="app-side">
        <a className="app-brand" href="/" aria-label="HICFND ACADEMIA — accueil">
          <Crest size={44} />
          <span className="brand-txt"><b>HICFND</b><span>ACADEMIA</span></span>
        </a>
        <div className="app-user">
          <span className="app-avatar" aria-hidden="true">{initiale}</span>
          <div className="app-user-txt">
            <b>{moi?.nom || (moi && !moi.connecte ? "Visiteur" : variant === "admin" ? "Propriétaire" : "Membre")}</b>
            {moi?.vip ? <span className="vip-badge">♛ Membre VIP certifié</span>
              : moi?.certifie ? <span className="app-role">Membre certifié</span>
              : <span className="app-role">{moi && !moi.connecte ? "Non connecté" : variant === "admin" ? "Administration" : "Étudiant"}</span>}
          </div>
        </div>
        <nav className="app-nav lotb-nav" aria-label={variant === "admin" ? "Gestion de l'académie" : "Espace étudiant"}>
          {nav.map((item) => {
            const cls = "app-nav-link" + (active === item.id ? " on" : "");
            const badge = badges?.[item.id] ?? 0;
            const inner = (<><Icon name={item.icon} size={18} /><span>{item.label}</span>
              {badge > 0 ? (
                <span aria-label={`${badge} en attente`} style={{
                  marginLeft: "auto", flex: "none", borderRadius: 999,
                  background: item.id === "moderation" ? "#dc2626" : "#c9a227",
                  color: item.id === "moderation" ? "#fff" : "#231a02",
                  padding: "1px 8px", fontSize: 12, fontWeight: 800,
                }}>{badge}</span>
              ) : null}</>);
            return onNavigate && !item.href ? (
              <button key={item.id} type="button" className={cls}
                aria-current={active === item.id ? "page" : undefined}
                onClick={() => onNavigate(item.id)}>{inner}</button>
            ) : onNavigate && variant === "member" && item.href?.startsWith("/mon-espace") ? (
              <button key={item.id} type="button" className={cls}
                aria-current={active === item.id ? "page" : undefined}
                onClick={() => onNavigate(item.id)}>{inner}</button>
            ) : (
              <a key={item.id} className={cls} href={item.href ?? "#"}
                aria-current={active === item.id ? "page" : undefined}>{inner}</a>
            );
          })}
          <span aria-hidden="true" style={{ gridColumn: "1 / -1", borderTop: "1px solid rgba(255,255,255,.12)", margin: "6px 0 2px" }} />
          {variant === "member" && moi?.estAdmin ? (
            <a className="app-nav-link" href="/gestion">
              <Icon name="shield" size={18} /><span>Gestion propriétaire</span>
            </a>
          ) : null}
          {variant === "admin" ? (
            <>
              <a className="app-nav-link" href="/mon-espace">
                <Icon name="grad" size={18} /><span>Mon espace étudiant</span>
              </a>
              <a className="app-nav-link" href="/chat">
                <Icon name="chat" size={18} /><span>Chat universel</span>
              </a>
            </>
          ) : null}
          {!modeApp ? (
            <a className="app-nav-link" href="/">
              <Icon name="book" size={18} /><span>Retour au site</span>
            </a>
          ) : null}
          {moi?.connecte ? (
            <button type="button" className="app-nav-link" onClick={deconnexion}>
              <Icon name="pen" size={18} /><span>Déconnexion</span>
            </button>
          ) : (
            <a className="app-nav-link" href="/connexion">
              <Icon name="pen" size={18} /><span>Se connecter</span>
            </a>
          )}
        </nav>
      </aside>
      <div className="app-main">{children}</div>
      <AssistantFloat />
    </div>
  );
}

export function AppTitle({ title, body }: { title: string; body?: string }) {
  return (
    <div className="app-title">
      <span className="gold-rule" aria-hidden="true" />
      <h1>{title}</h1>
      {body ? <p>{body}</p> : null}
    </div>
  );
}
