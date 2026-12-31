"use client";
import { useEffect, useState } from "react";
import { estApplicationEmbarquee } from "@/lib/app-api";

// Barre du bas EXACTE de la maquette application : 6 onglets, icônes
// dorées — Accueil, Formation, Live, Chat, Chat IA, Paramètres.
// Visible uniquement en mode application (PWA standalone, TWA,
// Capacitor embarqué, ou entrée /app) ; le site web garde ses
// 13 onglets approuvés, sans dilution.
export type OngletApp =
  | "accueil" | "formation" | "live" | "chat" | "chat-ia" | "parametres";

const ICONES: Record<OngletApp, React.ReactNode> = {
  accueil: <path d="M4 11.5 12 4l8 7.5M6.5 9.5V20h11V9.5M10 20v-5h4v5" />,
  formation: (
    <>
      <path d="M2.5 9.5 12 5l9.5 4.5L12 14z" />
      <path d="M6 11.8V16c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.2M21.5 9.5V15" />
    </>
  ),
  live: (
    <>
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
      <path d="M8.8 8.8a4.6 4.6 0 0 0 0 6.4M15.2 8.8a4.6 4.6 0 0 1 0 6.4M6.2 6.2a8.2 8.2 0 0 0 0 11.6M17.8 6.2a8.2 8.2 0 0 1 0 11.6" />
    </>
  ),
  chat: (
    <>
      <path d="M12 4c4.7 0 8.5 3.3 8.5 7.4S16.7 18.8 12 18.8c-.8 0-1.6-.1-2.4-.3L5 20l1-3.4C4.2 15.3 3.5 13.5 3.5 11.4 3.5 7.3 7.3 4 12 4z" />
      <circle cx="8.6" cy="11.4" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="11.4" r="1" fill="currentColor" stroke="none" />
      <circle cx="15.4" cy="11.4" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  "chat-ia": (
    <>
      <path d="M12 4v2.5M12 4a1.4 1.4 0 1 0 .01 0" />
      <rect x="5" y="7" width="14" height="10.5" rx="3.5" />
      <circle cx="9.5" cy="12" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="12" r="1.15" fill="currentColor" stroke="none" />
      <path d="M9.5 15.2c.8.6 4.2.6 5 0M3.5 12.5v2M20.5 12.5v2" />
    </>
  ),
  parametres: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3.5v2.6M12 17.9v2.6M3.5 12h2.6M17.9 12h2.6M6 6l1.8 1.8M16.2 16.2 18 18M18 6l-1.8 1.8M7.8 16.2 6 18" />
    </>
  ),
};

const ONGLETS: { id: OngletApp; label: string; href: string }[] = [
  { id: "accueil", label: "Accueil", href: "/app" },
  { id: "formation", label: "Formation", href: "/app?vue=formation" },
  { id: "live", label: "Live", href: "/app/live" },
  { id: "chat", label: "Chat", href: "/app/chat" },
  { id: "chat-ia", label: "Chat IA", href: "/app/chat-ia" },
  { id: "parametres", label: "Paramètres", href: "/app/parametres" },
];

function modeApplication(): boolean {
  if (estApplicationEmbarquee()) return true;
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
    document.referrer.startsWith("android-app://");
  if (standalone) sessionStorage.setItem("hicfnd-mode-app", "1");
  return standalone || sessionStorage.getItem("hicfnd-mode-app") === "1";
}

function ongletDepuisUrl(): OngletApp | null {
  const { pathname, search } = window.location;
  const vue = new URLSearchParams(search).get("vue");
  if (pathname === "/app") return vue === "formation" ? "formation" : "accueil";
  if (pathname === "/app/live") return "live";
  if (pathname === "/app/chat") return "chat";
  if (pathname === "/app/chat-ia") return "chat-ia";
  if (pathname === "/app/parametres") return "parametres";
  // Anciennes routes web conservées (13 onglets) : état actif seulement.
  if (pathname === "/chat") return "chat";
  if (pathname === "/mon-espace" && vue === "seances-live") return "live";
  if (pathname === "/mon-espace" && vue === "parametres") return "parametres";
  if (pathname.startsWith("/formations") || pathname === "/choisir") return "formation";
  return null;
}

// force : dans /app après l'onboarding. Sans force (montée dans le
// layout), la barre se montre seule en mode application, hors /app
// (l'onboarding n'a pas de barre) et hors gestion propriétaire.
export function AppBottomNav({
  force = false,
  active,
  onNavigate,
}: {
  force?: boolean;
  active?: OngletApp;
  onNavigate?: (onglet: OngletApp) => void;
}) {
  const [visible, setVisible] = useState(force);
  const [actifUrl, setActifUrl] = useState<OngletApp | null>(null);

  useEffect(() => {
    if (force) { setVisible(true); return; }
    const { pathname } = window.location;
    if (pathname === "/app" || pathname.startsWith("/gestion")) {
      setVisible(false);
      return;
    }
    // Écrans application /app/* : barre toujours visible (on y arrive
    // depuis l'onboarding /app, même hors PWA installée).
    if (pathname.startsWith("/app/")) {
      sessionStorage.setItem("hicfnd-mode-app", "1");
      setVisible(true);
      setActifUrl(ongletDepuisUrl());
      return;
    }
    setVisible(modeApplication());
    setActifUrl(ongletDepuisUrl());
  }, [force]);

  if (!visible) return null;
  const actif = active ?? actifUrl;

  return (
    <>
      <style>{`
        .ha-nav{position:fixed;left:0;right:0;bottom:0;z-index:300;display:grid;
          grid-template-columns:repeat(6,1fr);background:#fffdf7;
          border-top:1px solid #e7dcbf;box-shadow:0 -6px 24px rgba(7,22,51,.08);
          padding:8px 4px calc(8px + env(safe-area-inset-bottom))}
        .ha-nav a,.ha-nav button{display:flex;flex-direction:column;align-items:center;
          gap:3px;padding:4px 2px;background:none;border:none;cursor:pointer;
          font-family:inherit;font-size:11px;font-weight:600;color:#1a2340;
          text-decoration:none;-webkit-tap-highlight-color:transparent}
        .ha-nav svg{color:#b8912a}
        .ha-nav .on{color:#071633;font-weight:800}
        .ha-nav .on svg{color:#b8912a;filter:drop-shadow(0 2px 5px rgba(184,145,42,.45))}
        .ha-nav .on span{position:relative}
        .ha-nav .on span::after{content:"";position:absolute;left:50%;bottom:-5px;
          transform:translateX(-50%);width:18px;height:3px;border-radius:99px;
          background:linear-gradient(90deg,#d9b64a,#b8912a)}
        /* Le blason IA flottant laisse la place à l'onglet Chat IA. */
        .ia-float{display:none!important}
        .ia-panel{bottom:calc(96px + env(safe-area-inset-bottom))!important}
      `}</style>
      <nav className="ha-nav" aria-label="Navigation application HICFND">
        {ONGLETS.map((o) => {
          const contenu = (
            <>
              <svg width="25" height="25" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
                strokeLinejoin="round" aria-hidden="true">
                {ICONES[o.id]}
              </svg>
              <span>{o.label}</span>
            </>
          );
          const cls = actif === o.id ? "on" : undefined;
          if (onNavigate && (o.id === "accueil" || o.id === "formation")) {
            return (
              <button key={o.id} type="button" className={cls}
                aria-current={actif === o.id ? "page" : undefined}
                onClick={() => onNavigate(o.id)}>
                {contenu}
              </button>
            );
          }
          return (
            <a key={o.id} href={o.href} className={cls}
              aria-current={actif === o.id ? "page" : undefined}>
              {contenu}
            </a>
          );
        })}
      </nav>
    </>
  );
}
