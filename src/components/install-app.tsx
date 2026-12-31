"use client";

import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

// Invite « Installer l'application » : visible sur mobile tant que
// l'application n'est pas installée. Aucun changement de design du site.
export default function InstallApp() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
      // Déjà dans l'application (entrée /app ou Capacitor embarqué) :
      // aucune invite d'installation par-dessus les écrans maquette.
      window.location.pathname === "/app" ||
      window.location.protocol === "capacitor:" ||
      (window.location.hostname === "localhost" &&
        window.location.protocol === "https:");
    if (standalone) return;
    if (localStorage.getItem("hicfnd-install-masque") === "1") return;

    const ua = window.navigator.userAgent;
    const isIos = /iphone|ipad|ipod/i.test(ua);
    const isMobile = isIos || /android/i.test(ua) || window.innerWidth < 760;
    if (!isMobile) return;

    if (isIos) {
      setIos(true);
      setVisible(true);
      return;
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    const onInstalled = () => setVisible(false);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!visible) return null;

  const fermer = () => {
    localStorage.setItem("hicfnd-install-masque", "1");
    setVisible(false);
  };

  const installer = async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choix = await promptEvent.userChoice;
    if (choix.outcome === "accepted") setVisible(false);
    setPromptEvent(null);
  };

  return (
    <div
      role="dialog"
      aria-label="Installer l'application HICFND ACADEMIA"
      style={{
        position: "fixed",
        left: 12,
        right: 12,
        bottom: 12,
        zIndex: 90,
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: "#071633",
        color: "#fbf6ea",
        border: "2px solid #d9b64a",
        borderRadius: 16,
        padding: "12px 14px",
        boxShadow: "0 14px 34px rgba(7,22,51,.4)",
        fontFamily: "-apple-system,'Segoe UI',Roboto,Arial,sans-serif",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/192" alt="" width={48} height={48} style={{ borderRadius: 12, flex: "none" }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <strong style={{ display: "block", fontSize: 15 }}>Installer l&apos;application</strong>
        <span style={{ fontSize: 13, color: "#e7dcbf", lineHeight: 1.45 }}>
          {ios
            ? "Touchez Partager, puis « Sur l'écran d'accueil »."
            : "HICFND ACADEMIA sur votre écran d'accueil, en plein écran."}
        </span>
      </div>
      {!ios && (
        <button
          type="button"
          onClick={installer}
          style={{
            flex: "none",
            background: "linear-gradient(135deg,#f0d98c,#d9b64a 55%,#b8912a)",
            color: "#071633",
            border: "none",
            fontWeight: 800,
            fontSize: 14,
            padding: "12px 16px",
            borderRadius: 9,
            cursor: "pointer",
          }}
        >
          Installer
        </button>
      )}
      <button
        type="button"
        onClick={fermer}
        aria-label="Fermer"
        style={{
          flex: "none",
          background: "transparent",
          color: "#e7dcbf",
          border: "none",
          fontSize: 20,
          lineHeight: 1,
          cursor: "pointer",
          padding: 6,
        }}
      >
        ×
      </button>
    </div>
  );
}
