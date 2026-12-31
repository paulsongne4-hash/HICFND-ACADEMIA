"use client";
import type { ReactNode } from "react";
import { AssistantFloat } from "@/components/assistant-float";
import { Icon, Crest } from "@/components/ui";
import { useMe, deconnexion } from "@/components/me-client";

// Shell applicatif (charte officielle) : sidebar bleu nuit, aucun
// header/footer marketing. Espace étudiant, chat, salles et gestion.
export type NavItem = { id: string; label: string; icon: string; href?: string };

export const MEMBER_NAV: NavItem[] = [
  { id: "tableau-de-bord", label: "Tableau de bord", icon: "laptop", href: "/mon-espace" },
  { id: "mes-formations", label: "Mes formations", icon: "grad", href: "/mon-espace?vue=mes-formations" },
  { id: "progression", label: "Ma progression", icon: "target", href: "/mon-espace?vue=progression" },
  { id: "sessions", label: "Sessions en direct", icon: "video", href: "/mon-espace?vue=sessions" },
  { id: "chat", label: "Chat communautaire", icon: "chat", href: "/chat" },
  { id: "certificats", label: "Mes certificats", icon: "award", href: "/mon-espace?vue=certificats" },
  { id: "paiements", label: "Paiements", icon: "cart", href: "/mon-espace?vue=paiements" },
  { id: "notifications", label: "Notifications", icon: "spark", href: "/mon-espace?vue=notifications" },
  { id: "choisir", label: "Choisir mes formations", icon: "layers", href: "/choisir" },
  { id: "parametres", label: "Paramètres", icon: "tools", href: "/mon-espace?vue=parametres" },
];

export const ADMIN_NAV: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: "laptop" },
  { id: "inscrits", label: "Inscrits", icon: "users" },
  { id: "paiements", label: "Paiements", icon: "cart" },
  { id: "inscrire", label: "Inscrire une personne", icon: "pen" },
  { id: "formations", label: "Formations", icon: "book" },
  { id: "contenus", label: "Contenus des salles", icon: "layers" },
  { id: "certificats", label: "Certificats", icon: "award" },
  { id: "journal", label: "Sécurité & journal", icon: "shield" },
];

export function AppShell({
  variant, active, onNavigate, children,
}: {
  variant: "member" | "admin";
  active: string;
  onNavigate?: (id: string) => void;
  children: ReactNode;
}) {
  const moi = useMe();
  const nav = variant === "admin" ? ADMIN_NAV : MEMBER_NAV;
  const initiale = (moi?.nom || moi?.email || "H").trim().charAt(0).toUpperCase();
  return (
    <div className="app-shell">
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
        <nav className="app-nav" aria-label={variant === "admin" ? "Gestion de l'académie" : "Espace étudiant"}>
          {nav.map((item) => {
            const cls = "app-nav-link" + (active === item.id ? " on" : "");
            const inner = (<><Icon name={item.icon} size={18} /><span>{item.label}</span></>);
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
          {variant === "member" && moi?.estAdmin ? (
            <a className="app-nav-link" href="/gestion">
              <Icon name="shield" size={18} /><span>Gestion de l&apos;académie</span>
            </a>
          ) : null}
          {variant === "admin" ? (
            <>
              <a className="app-nav-link" href="/mon-espace">
                <Icon name="grad" size={18} /><span>Mon espace étudiant</span>
              </a>
              <a className="app-nav-link" href="/chat">
                <Icon name="chat" size={18} /><span>Chat communautaire</span>
              </a>
            </>
          ) : null}
          <a className="app-nav-link" href="/">
            <Icon name="book" size={18} /><span>Retour au site</span>
          </a>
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
