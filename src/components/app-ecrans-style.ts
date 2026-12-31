import type { CSSProperties } from "react";

// Styles partagés des écrans application lot B (Live / Chat / Chat IA /
// Paramètres), maquette propriétaire : crème, bleu nuit, or, serif.
// En ligne et préfixés par l'usage : aucun conflit avec globals.css ni
// avec les écrans du lot A (onboarding / accueil / formation).
export const NAVY = "#0a1f44";
export const NAVY2 = "#071633";
export const GOLD = "#c9a227";
export const GOLD2 = "#b8912a";
export const CREAM = "#fbf7ee";
export const MUTED = "#5a637e";
export const LINE = "#e9dfc6";
export const SERIF = "Georgia,'Times New Roman',serif";

export const ecran: CSSProperties = {
  minHeight: "100dvh",
  background: `radial-gradient(700px 420px at 85% -5%,#f3e7c8 0,transparent 55%),linear-gradient(180deg,#fffdf7,${CREAM} 75%)`,
  padding: "calc(18px + env(safe-area-inset-top)) 20px 112px",
  maxWidth: 640,
  margin: "0 auto",
  boxSizing: "border-box",
};
export const titreEcran: CSSProperties = {
  fontFamily: SERIF, color: NAVY, fontSize: 31, margin: "4px 0 16px",
};
export const sectionTitre: CSSProperties = {
  display: "flex", alignItems: "baseline", justifyContent: "space-between",
  margin: "24px 0 12px",
};
export const carte: CSSProperties = {
  background: "#fffdf8", border: `1px solid ${LINE}`, borderRadius: 18,
  padding: 18, boxShadow: "0 6px 18px rgba(7,22,51,.05)", marginBottom: 14,
};
export const vide: CSSProperties = { ...carte, textAlign: "center", color: MUTED, padding: "30px 18px" };
export const note: CSSProperties = { color: MUTED, fontSize: 14, lineHeight: 1.6 };
export const btnNavy: CSSProperties = {
  display: "block", width: "100%", border: 0, borderRadius: 14, padding: "15px 20px",
  background: `linear-gradient(180deg,#122a5c,${NAVY2})`, color: "#fff",
  fontWeight: 800, fontSize: 16, textAlign: "center", textDecoration: "none",
  cursor: "pointer", boxSizing: "border-box",
};
export const btnBlanc: CSSProperties = {
  ...btnNavy, background: "#fff", color: NAVY, border: `1.5px solid ${LINE}`,
  boxShadow: "none",
};
export const avatar: CSSProperties = {
  flex: "none", width: 52, height: 52, borderRadius: "50%", display: "grid",
  placeItems: "center", background: `linear-gradient(150deg,#122a5c,${NAVY2})`,
  color: GOLD, fontFamily: SERIF, fontWeight: 800, fontSize: 20,
  border: `2px solid ${GOLD}`,
};
export const onglets: CSSProperties = {
  display: "flex", borderBottom: `2px solid ${LINE}`, marginBottom: 8,
};
export const onglet = (actif: boolean): CSSProperties => ({
  flex: 1, background: "none", border: 0, padding: "13px 4px", fontSize: 15.5,
  fontWeight: 700, color: actif ? NAVY : MUTED, cursor: "pointer",
  borderBottom: `3px solid ${actif ? NAVY : "transparent"}`, marginBottom: -2,
});
export const saisie: CSSProperties = {
  position: "fixed", left: 0, right: 0, zIndex: 45,
  bottom: "calc(74px + env(safe-area-inset-bottom))",
  background: CREAM, padding: "10px 16px", display: "flex", gap: 10,
  maxWidth: 640, margin: "0 auto", boxSizing: "border-box",
};
export const champSaisie: CSSProperties = {
  flex: 1, border: `1.5px solid ${LINE}`, borderRadius: 99, padding: "14px 18px",
  fontSize: 16, background: "#fff", color: "#1a2340", minWidth: 0,
};
export const btnEnvoi: CSSProperties = {
  flex: "none", width: 52, height: 52, borderRadius: "50%", border: 0,
  color: "#f0d98c", background: `linear-gradient(150deg,#122a5c,${NAVY2})`,
  display: "grid", placeItems: "center", cursor: "pointer", fontSize: 20,
};
export const bulle = (moi: boolean): CSSProperties => ({
  maxWidth: "82%", alignSelf: moi ? "flex-end" : "flex-start",
  background: moi ? NAVY : "#fff", color: moi ? "#fff" : "#1a2340",
  border: `1px solid ${moi ? NAVY : LINE}`,
  borderRadius: moi ? "16px 16px 5px 16px" : "16px 16px 16px 5px",
  padding: "11px 14px",
});
export const fmtDate = (iso: string, opts?: Intl.DateTimeFormatOptions) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleString("fr-FR", { timeZone: "Africa/Lome", ...opts });
};
