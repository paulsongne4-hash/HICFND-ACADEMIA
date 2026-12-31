"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LOGO_ACADEMIA } from "@/lib/logos";
import { supabaseBrowser, AUTH_NOT_CONFIGURED } from "@/lib/supabase-browser";
import {
  apiFetch, estApplicationEmbarquee, enregistrerJetonCode,
} from "@/lib/app-api";
import { AppBottomNav, type OngletApp } from "@/components/app-bottom-nav";
import { AssistantFloat } from "@/components/assistant-float";
import { CourseVisual, domaineDe, titreComplet } from "@/components/course-visual";
import type { Moi } from "@/components/me-client";

// Application HICFND — maquette officielle reproduite écran par écran :
// 1 Bienvenue, 2 Apprenez à votre rythme, 3 Des avantages uniques,
// 4 Connectez-vous à votre compte (Connexion / Inscription réelles,
// Google réel sur PWA/web ; Facebook/Apple absents car non branchés),
// 5 Prêt à réussir ? Puis Accueil et Formation en données réelles
// uniquement : vrai prénom, vraies formations, vrais prix, aucune
// note, aucun pourcentage, aucun cours inventé.
// Fonctionne en assets locaux embarqués (Capacitor) : images et logo
// locaux, données dynamiques via l'API de production (app-api).
type Formation = {
  slug: string; titre: string; description: string | null;
  prixNormal: number | null; prixPromo: number;
  modules: number; lecons: number; inscrits?: number;
};
type Vue = "onboarding" | "accueil" | "formation";
const fmt = (n: number) => n.toLocaleString("fr-FR");

const CSS = `
.ha{--navy:#071633;--navy2:#0d2150;--gold:#b8912a;--gold2:#d9b64a;--gold3:#f0d98c;
  --cream:#fbf6ea;--ink:#1a2340;--muted:#5a637e;--line:#e7dcbf;
  --serif:"Playfair Display",Georgia,"Times New Roman",serif;
  min-height:100dvh;background:linear-gradient(180deg,#fffdf7,var(--cream) 55%,#f7efdb);
  color:var(--ink);font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
  box-sizing:border-box;-webkit-tap-highlight-color:transparent}
.ha *{box-sizing:border-box}
.ha-in{max-width:480px;margin:0 auto;padding:18px 22px calc(28px + env(safe-area-inset-bottom));
  min-height:100dvh;display:flex;flex-direction:column;position:relative}
.ha-passer{align-self:flex-end;background:none;border:none;color:var(--gold);
  font-size:15px;font-weight:600;cursor:pointer;padding:6px 2px;font-family:inherit}
.ha-logo{display:block;margin:2px auto 0;mix-blend-mode:multiply}
.ha-h1{font-family:var(--serif);color:var(--navy);font-weight:700;line-height:1.18;margin:0}
.ha-sub{color:var(--muted);line-height:1.55;margin:0}
.ha-btn{display:block;width:100%;background:linear-gradient(180deg,var(--navy2),var(--navy));
  color:#fff;border:none;border-radius:12px;padding:16px 20px;font-size:16.5px;
  font-weight:700;cursor:pointer;font-family:inherit;text-align:center;text-decoration:none;
  box-shadow:0 10px 24px rgba(7,22,51,.25)}
.ha-btn:disabled{opacity:.6;cursor:wait}
.ha-btn-or{background:linear-gradient(135deg,var(--gold3),var(--gold2) 55%,var(--gold));color:var(--navy)}
.ha-dots{display:flex;gap:7px;align-items:center}
.ha-dots i{width:8px;height:8px;border-radius:99px;background:#ddd2b4;display:block}
.ha-dots i.on{background:var(--gold);width:9px;height:9px}
.ha-pied{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:auto;padding-top:22px}
.ha-pied .ha-btn{width:auto;min-width:150px;padding:14px 30px}
/* Écran 1 — Bienvenue */
.ha-bienvenue{flex:1;display:flex;flex-direction:column}
.ha-bienvenue .ha-h1{font-size:37px;margin-top:14px}
.ha-bienvenue .ha-sub{font-size:15.5px;margin-top:10px;max-width:300px}
.ha-hero{margin:20px -22px -28px;flex:1;min-height:300px;position:relative;
  border-radius:0 0 0 0;overflow:hidden;background:var(--navy)}
.ha-hero::before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;
  background:linear-gradient(180deg,#f7efdb 0,rgba(247,239,219,0) 22%)}
.ha-hero img{width:100%;height:100%;object-fit:cover;object-position:50% 18%;display:block;position:absolute;inset:0}
.ha-hero .ha-dots{position:absolute;z-index:2;left:50%;transform:translateX(-50%);
  bottom:calc(16px + env(safe-area-inset-bottom))}
.ha-hero .ha-dots i{background:rgba(255,255,255,.45)}
.ha-hero .ha-dots i.on{background:#fff}
/* Écrans 2 et 3 */
.ha-titre-ecran{font-size:34px;margin-top:26px}
.ha-titre-ecran + .ha-sub{margin-top:12px;font-size:15.5px;max-width:320px}
.ha-telephone-zone{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:26px 0 8px}
.ha-livres{flex:none;margin-right:-26px;z-index:2;align-self:flex-end;margin-bottom:34px}
.ha-telephone{width:212px;flex:none;background:#101828;border-radius:34px;padding:9px;
  box-shadow:0 24px 48px rgba(7,22,51,.28)}
.ha-telephone-in{background:#fffdf7;border-radius:27px;padding:16px 14px 18px;min-height:330px}
.ha-telephone-in h3{font-family:var(--serif);color:var(--navy);margin:2px 0 12px;font-size:16px}
.ha-mini-cours{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #f0e6cb}
.ha-mini-cours:last-child{border-bottom:none}
.ha-mini-cours .vis{width:44px;height:44px;flex:none;border-radius:9px;overflow:hidden}
.ha-mini-cours .vis svg{width:100%;height:100%;display:block}
.ha-mini-cours b{display:block;font-size:12.5px;color:var(--navy);line-height:1.3}
.ha-mini-cours small{color:var(--muted);font-size:11px}
.ha-avantages{flex:1;display:flex;flex-direction:column;justify-content:center;gap:16px;padding:24px 0 6px}
.ha-avantage{display:flex;gap:16px;align-items:center;background:rgba(255,255,255,.72);
  border:1px solid var(--line);border-radius:16px;padding:18px}
.ha-avantage .ico{width:56px;height:56px;flex:none;border-radius:14px;color:var(--gold2);
  background:linear-gradient(160deg,var(--navy2),var(--navy));display:flex;align-items:center;justify-content:center}
.ha-avantage b{display:block;color:var(--navy);font-size:16.5px;margin-bottom:3px}
.ha-avantage p{margin:0;color:var(--muted);font-size:14px;line-height:1.5}
/* Écran 4 — compte */
.ha-compte .ha-h1{font-size:29px;text-align:center;margin-top:8px}
.ha-compte .ha-sub{text-align:center;font-size:14px;margin-top:8px}
.ha-onglets{display:grid;grid-template-columns:1fr 1fr;margin:24px 0 18px;border-bottom:1.5px solid var(--line)}
.ha-onglets button{background:none;border:none;font-family:inherit;font-size:16px;font-weight:600;
  color:var(--muted);padding:12px 4px;cursor:pointer;border-bottom:2.5px solid transparent;margin-bottom:-1.5px}
.ha-onglets button.on{color:var(--navy);font-weight:800;border-bottom-color:var(--navy)}
.ha-champ{margin-bottom:14px}
.ha-champ input{width:100%;padding:15px 16px;border:1.5px solid var(--line);border-radius:11px;
  background:#fff;font-size:15.5px;font-family:inherit;color:var(--ink);outline:none}
.ha-champ input:focus{border-color:var(--gold2);box-shadow:0 0 0 3px rgba(217,182,74,.22)}
.ha-pw{position:relative}
.ha-pw input{padding-right:50px}
.ha-oeil{position:absolute;right:6px;top:50%;transform:translateY(-50%);background:none;border:none;
  color:var(--muted);cursor:pointer;padding:9px;display:flex}
.ha-oublie{background:none;border:none;color:var(--navy);font-size:13.5px;font-weight:600;
  cursor:pointer;padding:2px 0 14px;font-family:inherit}
.ha-ou{display:flex;align-items:center;gap:14px;color:var(--muted);font-size:13px;margin:20px 0 16px}
.ha-ou::before,.ha-ou::after{content:"";flex:1;border-top:1px solid var(--line)}
.ha-google{display:flex;align-items:center;justify-content:center;gap:11px;width:100%;
  background:#fff;border:1.5px solid var(--line);border-radius:12px;padding:14px;
  font-size:15.5px;font-weight:700;color:var(--navy);cursor:pointer;font-family:inherit}
.ha-msg{background:#fdf3d7;border:1px solid var(--gold2);color:#6b5410;border-radius:11px;
  padding:12px 14px;font-size:14px;line-height:1.55;margin:14px 0 0}
.ha-lien-discret{display:block;margin:16px auto 0;background:none;border:none;color:var(--gold);
  font-size:14px;font-weight:700;cursor:pointer;font-family:inherit}
.ha-conditions{display:flex;gap:10px;align-items:flex-start;font-size:13px;color:var(--muted);
  line-height:1.55;margin:4px 0 16px}
.ha-conditions input{width:19px;height:19px;flex:none;margin-top:1px;accent-color:var(--navy)}
/* Écran 5 — Prêt à réussir */
.ha-pret{text-align:center;flex:1;display:flex;flex-direction:column}
.ha-pret .ha-h1{font-size:33px;margin-top:10px}
.ha-pret .ha-sub{margin:10px auto 0;max-width:310px;font-size:15px}
.ha-pret-zone{position:relative;flex:1;display:flex;align-items:flex-end;justify-content:center;margin-top:8px}
.ha-pret-zone img{width:min(330px,88%);display:block;border-radius:22px;
  -webkit-mask-image:linear-gradient(180deg,#000 82%,transparent 99%);
  mask-image:linear-gradient(180deg,#000 82%,transparent 99%)}
.ha-badge-or{position:absolute;width:52px;height:52px;border-radius:50%;color:var(--gold);
  border:1.5px solid var(--gold2);background:rgba(255,253,247,.85);
  display:flex;align-items:center;justify-content:center}
/* Accueil / Formation */
.ha-page{padding-bottom:calc(104px + env(safe-area-inset-bottom))}
.ha-entete{display:flex;align-items:center;gap:10px}
.ha-entete .crest{width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:50% 30%;
  border:2px solid var(--gold2);background:#fff;flex:none}
.ha-entete b{display:block;font-family:var(--serif);letter-spacing:.14em;color:var(--navy);font-size:16px;line-height:1.1}
.ha-entete small{letter-spacing:.42em;color:var(--gold);font-size:8.5px;font-weight:700}
.ha-cloche{margin-left:auto;background:none;border:none;color:var(--navy);cursor:pointer;padding:8px;display:flex}
.ha-bonjour{font-family:var(--serif);font-size:27px;color:var(--navy);margin:24px 0 6px;font-weight:700}
.ha-bonjour + p{color:var(--muted);margin:0;font-size:14.5px;line-height:1.55}
.ha-carte{background:rgba(255,255,255,.82);border:1px solid var(--line);border-radius:16px;padding:18px}
.ha-progression{margin-top:20px;display:flex;align-items:center;gap:16px}
.ha-progression h2,.ha-section-titre{font-size:16px;color:var(--navy);margin:0;font-weight:800}
.ha-progression .chiffres{margin-top:8px;font-size:14px;color:var(--muted);line-height:1.65}
.ha-progression .chiffres b{color:var(--gold);font-size:19px}
.ha-anneau{margin-left:auto;flex:none;text-align:center}
.ha-anneau small{display:block;color:var(--muted);font-size:10.5px;margin-top:3px;max-width:86px}
.ha-section{margin-top:26px}
.ha-section-entete{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:12px}
.ha-voir-tout{background:none;border:none;color:var(--gold);font-weight:700;font-size:13.5px;
  cursor:pointer;font-family:inherit;padding:4px 0}
.ha-cours{display:flex;gap:14px;align-items:center;background:rgba(255,255,255,.82);
  border:1px solid var(--line);border-radius:16px;padding:13px;margin-bottom:11px;
  text-decoration:none;color:inherit}
.ha-cours .vis{width:72px;height:72px;flex:none;border-radius:12px;overflow:hidden}
.ha-cours .vis svg{width:100%;height:100%;display:block}
.ha-cours b{display:block;color:var(--navy);font-size:15.5px;line-height:1.35}
.ha-cours small{color:var(--muted);font-size:12.5px;display:block;margin-top:3px;line-height:1.45}
.ha-cours .prix{margin-left:auto;text-align:right;flex:none}
.ha-cours .prix s{display:block;color:var(--muted);font-size:12px}
.ha-cours .prix strong{color:var(--navy);font-size:15px;white-space:nowrap}
.ha-cours .prix strong em{font-style:normal;color:var(--gold);font-size:11.5px}
.ha-chip{display:inline-block;background:var(--cream);border:1px solid var(--gold2);color:#7a5c10;
  border-radius:99px;padding:2px 10px;font-size:11.5px;font-weight:700;margin-top:6px}
.ha-vide{color:var(--muted);font-size:14.5px;line-height:1.6}
.ha-recherche{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid var(--line);
  border-radius:12px;padding:0 15px;margin-top:18px;color:var(--muted)}
.ha-recherche input{flex:1;border:none;outline:none;padding:15px 0;font-size:15px;
  font-family:inherit;background:none;color:var(--ink);min-width:0}
.ha-filtres{display:flex;gap:8px;margin:16px -22px 4px;padding:2px 22px;overflow-x:auto;scrollbar-width:none}
.ha-filtres::-webkit-scrollbar{display:none}
.ha-filtres button{flex:none;border:1.5px solid var(--line);background:#fff;color:var(--ink);
  border-radius:99px;padding:9px 17px;font-size:14px;font-weight:600;cursor:pointer;font-family:inherit}
.ha-filtres button.on{background:var(--navy);border-color:var(--navy);color:#fff}
.ha-categories{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 4px}
.ha-categories button{border:1px solid var(--gold2);background:var(--cream);color:#7a5c10;
  border-radius:99px;padding:7px 13px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit}
.ha-categories button.on{background:var(--gold2);color:var(--navy)}
`;

function Dots({ etape }: { etape: number }) {
  return (
    <div className="ha-dots" aria-hidden="true">
      {[0, 1, 2].map((i) => <i key={i} className={i === etape ? "on" : undefined} />)}
    </div>
  );
}

function Oeil({ montre, onClick }: { montre: boolean; onClick: () => void }) {
  return (
    <button type="button" className="ha-oeil" onClick={onClick}
      aria-label={montre ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        {montre
          ? <path d="M3 3l18 18M10.6 5.2A9.8 9.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7a12.6 12.6 0 0 1-2.7 3.7M6.6 6.9A12.4 12.4 0 0 0 2.5 12c1 2.5 4.5 7 9.5 7 1.5 0 2.9-.4 4.1-1M9.9 9.9a3 3 0 0 0 4.2 4.2" />
          : <><path d="M2.5 12C3.5 9.5 7 5 12 5s8.5 4.5 9.5 7c-1 2.5-4.5 7-9.5 7S3.5 14.5 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>}
      </svg>
    </button>
  );
}

function GoogleG() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/>
    </svg>
  );
}

export default function AppOnboarding() {
  const [vue, setVue] = useState<Vue>("onboarding");
  const [etape, setEtape] = useState(0); // 0..4, les 5 écrans maquette
  const [moi, setMoi] = useState<Moi | null>(null);
  const [catalogue, setCatalogue] = useState<Formation[] | null>(null);
  const [catalogueErreur, setCatalogueErreur] = useState(false);

  const chargerMoi = useCallback(async (): Promise<Moi> => {
    try {
      const r = await apiFetch("/api/me");
      const d = (await r.json().catch(() => ({ connecte: false }))) as Moi;
      setMoi(d);
      return d;
    } catch {
      const d = { connecte: false };
      setMoi(d);
      return d;
    }
  }, []);

  useEffect(() => {
    sessionStorage.setItem("hicfnd-mode-app", "1");
    const vueUrl = new URLSearchParams(window.location.search).get("vue");
    void (async () => {
      const d = await chargerMoi();
      if (d.connecte) {
        setVue(vueUrl === "formation" ? "formation" : "accueil");
      } else if (vueUrl === "formation") {
        setVue("formation"); // catalogue consultable sans compte
      } else if (localStorage.getItem("hicfnd-onboarding-vu") === "1") {
        setEtape(3); // retour : directement l'écran compte
      }
    })();
    apiFetch("/api/public")
      .then((r) => r.json())
      .then((d) => setCatalogue((d.formations ?? []) as Formation[]))
      .catch(() => { setCatalogue([]); setCatalogueErreur(true); });
  }, [chargerMoi]);

  const terminerOnboarding = useCallback(() => {
    try { localStorage.setItem("hicfnd-onboarding-vu", "1"); } catch { /* ignore */ }
    setVue("accueil");
    window.history.replaceState(null, "", "/app");
    window.scrollTo({ top: 0 });
  }, []);

  const naviguer = useCallback((onglet: OngletApp) => {
    if (onglet !== "accueil" && onglet !== "formation") return;
    setVue(onglet);
    window.history.replaceState(
      null, "", onglet === "formation" ? "/app?vue=formation" : "/app");
    window.scrollTo({ top: 0 });
  }, []);

  if (vue === "accueil" || vue === "formation") {
    return (
      <main className="ha">
        <style>{CSS}</style>
        <div className="ha-in ha-page">
          {vue === "accueil" ? (
            <Accueil moi={moi} catalogue={catalogue} erreur={catalogueErreur}
              onFormation={() => naviguer("formation")}
              onConnexion={() => { setVue("onboarding"); setEtape(3); }} />
          ) : (
            <FormationEcran moi={moi} catalogue={catalogue} erreur={catalogueErreur} />
          )}
        </div>
        <AssistantFloat />
        <AppBottomNav force active={vue} onNavigate={naviguer} />
      </main>
    );
  }

  return (
    <main className="ha">
      <style>{CSS}</style>
      <div className="ha-in">
        {etape === 0 && (
          <section className="ha-bienvenue">
            <button type="button" className="ha-passer"
              onClick={() => setEtape(3)}>Passer</button>
            {/* Logo officiel exact, embarqué localement (jamais redessiné). */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="ha-logo" src={LOGO_ACADEMIA} alt="HICFND ACADEMIA"
              width={168} height={168} />
            <h1 className="ha-h1">Bienvenue sur<br />HICFND</h1>
            <p className="ha-sub">Votre plateforme d&apos;apprentissage
              intelligente et accessible à tous.</p>
            <div className="ha-hero">
              {/* Visuel local du bundle, généré pour la maquette. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/app/bienvenue.webp" alt="" />
              <Dots etape={0} />
            </div>
            <button type="button" className="ha-btn" style={{ marginTop: 18 }}
              onClick={() => setEtape(1)}>Suivant</button>
          </section>
        )}

        {etape === 1 && (
          <section style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <button type="button" className="ha-passer"
              onClick={() => setEtape(3)}>Passer</button>
            <h1 className="ha-h1 ha-titre-ecran">Apprenez à<br />votre rythme</h1>
            <p className="ha-sub">Accédez à des formations de qualité
              partout et à tout moment.</p>
            <div className="ha-telephone-zone">
              <svg className="ha-livres" width="104" height="92" viewBox="0 0 104 92"
                aria-hidden="true">
                <rect x="14" y="66" width="76" height="13" rx="3" fill="#e9dcc0" stroke="#b8912a" />
                <rect x="20" y="52" width="64" height="13" rx="3" fill="#fffdf7" stroke="#b8912a" />
                <path d="M52 14 94 30 52 46 10 30Z" fill="#071633" />
                <path d="M30 38v14c0 6 44 6 44 0V38L52 47Z" fill="#0d2150" />
                <path d="M94 30v18" stroke="#d9b64a" strokeWidth="3" strokeLinecap="round" />
                <circle cx="94" cy="52" r="4" fill="#d9b64a" />
              </svg>
              <div className="ha-telephone">
                <div className="ha-telephone-in">
                  <h3>Mes formations</h3>
                  {(catalogue ?? []).slice(0, 3).map((f) => (
                    <div key={f.slug} className="ha-mini-cours">
                      <span className="vis">
                        <CourseVisual slug={f.slug} titre={titreComplet(f.slug, f.titre)} />
                      </span>
                      <span>
                        <b>{titreComplet(f.slug, f.titre)}</b>
                        <small>{f.lecons > 0
                          ? `${f.modules} module${f.modules > 1 ? "s" : ""} · ${f.lecons} leçon${f.lecons > 1 ? "s" : ""}`
                          : "Leçons à venir"}</small>
                      </span>
                    </div>
                  ))}
                  {catalogue !== null && catalogue.length === 0 && (
                    <p className="ha-vide">Les formations de l&apos;académie
                      arrivent ici dès leur publication.</p>
                  )}
                  {catalogue === null && <p className="ha-vide">Chargement…</p>}
                </div>
              </div>
            </div>
            <div className="ha-pied">
              <Dots etape={1} />
              <button type="button" className="ha-btn"
                onClick={() => setEtape(2)}>Suivant</button>
            </div>
          </section>
        )}

        {etape === 2 && (
          <section style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <button type="button" className="ha-passer"
              onClick={() => setEtape(3)}>Passer</button>
            <h1 className="ha-h1 ha-titre-ecran">Des avantages<br />uniques</h1>
            <p className="ha-sub">Profitez d&apos;outils puissants pour booster
              votre apprentissage.</p>
            <div className="ha-avantages">
              {[
                {
                  titre: "Formations certifiantes",
                  texte: "Obtenez des certificats reconnus.",
                  icone: <path d="M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14 7 21l5-2.5L17 21l-1.5-7M9.5 9l1.8 1.8L15 7" />,
                },
                {
                  titre: "Chat IA intelligent",
                  texte: "Obtenez des réponses instantanées à vos questions.",
                  icone: <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12.5h5" />,
                },
                {
                  titre: "Suivi de progression",
                  texte: "Suivez vos progrès et atteignez vos objectifs.",
                  icone: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2M14 7l3-3 3 2" />,
                },
              ].map((a) => (
                <div key={a.titre} className="ha-avantage">
                  <span className="ico">
                    <svg width="27" height="27" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
                      strokeLinejoin="round" aria-hidden="true">{a.icone}</svg>
                  </span>
                  <span><b>{a.titre}</b><p>{a.texte}</p></span>
                </div>
              ))}
            </div>
            <div className="ha-pied">
              <Dots etape={2} />
              <button type="button" className="ha-btn"
                onClick={() => setEtape(3)}>Suivant</button>
            </div>
          </section>
        )}

        {etape === 3 && (
          <CompteEcran
            onConnecte={async () => { await chargerMoi(); setEtape(4); }}
            onPasser={() => setEtape(4)}
          />
        )}

        {etape === 4 && (
          <section className="ha-pret">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="ha-logo" src={LOGO_ACADEMIA} alt="HICFND ACADEMIA"
              width={132} height={132} />
            <h1 className="ha-h1">Prêt à réussir ?</h1>
            <p className="ha-sub">Rejoignez des milliers d&apos;apprenants
              et transformez vos compétences dès aujourd&apos;hui.</p>
            <div className="ha-pret-zone">
              <span className="ha-badge-or" style={{ left: 2, top: "16%" }} aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14 7 21l5-2.5L17 21l-1.5-7" />
                </svg>
              </span>
              <span className="ha-badge-or" style={{ right: 2, top: "10%" }} aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" />
                </svg>
              </span>
              <span className="ha-badge-or" style={{ right: 6, bottom: "26%" }} aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19 9 13l4 3 6-8M14 8h5v5" />
                </svg>
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/app/reussir.webp" alt="" />
            </div>
            <button type="button" className="ha-btn" onClick={terminerOnboarding}>
              Commencer
            </button>
          </section>
        )}
      </div>
    </main>
  );
}

// Écran 4 maquette : onglets Connexion / Inscription fonctionnels,
// e-mail, mot de passe avec œil, bouton navy, Google réel (PWA/web).
// Facebook / Apple ne sont pas affichés : ils ne sont pas branchés.
// Le code d'accès de l'administration reste accessible en lien discret.
function CompteEcran({ onConnecte, onPasser }: {
  onConnecte: () => void; onPasser: () => void;
}) {
  const [onglet, setOnglet] = useState<"connexion" | "inscription">("connexion");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [montre, setMontre] = useState(false);
  const [conditions, setConditions] = useState(false);
  const [codeVisible, setCodeVisible] = useState(false);
  const [codeAcces, setCodeAcces] = useState("");
  const [verification, setVerification] = useState(false);
  const [codeVerif, setCodeVerif] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const embarquee = estApplicationEmbarquee();

  async function connecter(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (!email.includes("@")) return setMsg("Entrez votre adresse e-mail.");
    if (!password) return setMsg("Entrez votre mot de passe.");
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true);
    const { data, error } = await sb.auth.signInWithPassword({
      email: email.trim().toLowerCase(), password,
    }).catch(() => ({ data: { session: null }, error: new Error("réseau") }));
    setBusy(false);
    if (error) {
      const m = (error.message || "").toLowerCase();
      return setMsg(m.includes("confirm")
        ? "Votre e-mail n'est pas encore vérifié : entrez le code reçu par e-mail après votre inscription."
        : "Connexion refusée : e-mail ou mot de passe incorrect.");
    }
    if (data.session) onConnecte();
    else setMsg("Session non établie, réessayez.");
  }

  async function inscrire(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (nom.trim().length < 2) return setMsg("Entrez votre nom complet.");
    if (!email.includes("@")) return setMsg("Entrez une adresse e-mail valide.");
    if (password.length < 8) return setMsg("Mot de passe : 8 caractères minimum.");
    if (!conditions) return setMsg("Cochez l'acceptation des conditions pour continuer.");
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true);
    const { data, error } = await sb.auth.signUp({
      email: email.trim(), password,
      options: {
        emailRedirectTo: embarquee ? undefined
          : window.location.origin + "/auth/callback?next=/app",
        data: { nom_complet: nom.trim() },
      },
    }).catch(() => ({ data: { session: null }, error: new Error("réseau") }));
    setBusy(false);
    if (error) return setMsg("Inscription impossible : " + error.message);
    if (data.session) { onConnecte(); return; }
    setVerification(true);
    setMsg("Inscription reçue. Un code de vérification vient d'être envoyé à "
      + email + " : entrez-le ci-dessous pour activer votre compte.");
  }

  async function verifier() {
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true); setMsg("");
    const { error } = await sb.auth.verifyOtp({
      email: email.trim(), token: codeVerif.trim(), type: "signup",
    }).catch(() => ({ error: new Error("réseau") }));
    setBusy(false);
    if (error) return setMsg("Code refusé : vérifiez le code reçu par e-mail.");
    onConnecte();
  }

  async function motDePasseOublie() {
    if (!email.includes("@")) return setMsg("Entrez d'abord votre adresse e-mail ci-dessus.");
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true);
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: embarquee ? undefined
        : window.location.origin + "/auth/callback?next=/app",
    }).catch(() => ({ error: new Error("réseau") }));
    setBusy(false);
    setMsg(error ? "Envoi impossible pour le moment, réessayez."
      : "Un e-mail de réinitialisation vient d'être envoyé à " + email + ".");
  }

  async function avecCodeAcces(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (codeAcces.trim().length < 4) return setMsg("Entrez votre code d'accès.");
    setBusy(true);
    try {
      const r = await apiFetch("/api/auth/code-acces", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeAcces.trim() }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) setMsg(d.error || "Code d'accès refusé.");
      else {
        if (typeof d.jeton === "string") enregistrerJetonCode(d.jeton);
        onConnecte();
      }
    } catch {
      setMsg("Connexion impossible pour le moment, réessayez.");
    } finally { setBusy(false); }
  }

  async function google() {
    const sb = supabaseBrowser();
    if (!sb) return setMsg(AUTH_NOT_CONFIGURED);
    setBusy(true); setMsg("");
    const { data, error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin + "/auth/callback?next=/app",
        skipBrowserRedirect: true,
      },
    }).catch(() => ({ data: { url: null }, error: new Error("réseau") }));
    if (error || !data?.url) {
      setBusy(false);
      return setMsg("La connexion Google n'a pas abouti. Utilisez votre e-mail et votre mot de passe, ou votre code d'accès.");
    }
    try {
      const r = await fetch(data.url, { redirect: "manual" });
      if (r.type !== "opaqueredirect" && !r.ok) {
        setBusy(false);
        return setMsg("La connexion Google n'a pas abouti. Utilisez votre e-mail et votre mot de passe, ou votre code d'accès.");
      }
    } catch { /* réseau : le navigateur suit la redirection */ }
    window.location.href = data.url;
  }

  return (
    <section className="ha-compte" style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ha-logo" src={LOGO_ACADEMIA} alt="HICFND ACADEMIA"
        width={128} height={128} />
      <h1 className="ha-h1">Connectez-vous<br />à votre compte</h1>
      <p className="ha-sub">Accédez à tout votre univers d&apos;apprentissage.</p>

      <div className="ha-onglets" role="tablist">
        <button type="button" role="tab" aria-selected={onglet === "connexion"}
          className={onglet === "connexion" ? "on" : undefined}
          onClick={() => { setOnglet("connexion"); setMsg(""); setCodeVisible(false); }}>
          Connexion
        </button>
        <button type="button" role="tab" aria-selected={onglet === "inscription"}
          className={onglet === "inscription" ? "on" : undefined}
          onClick={() => { setOnglet("inscription"); setMsg(""); setCodeVisible(false); }}>
          Inscription
        </button>
      </div>

      {codeVisible ? (
        <form onSubmit={avecCodeAcces}>
          <p className="ha-sub" style={{ fontSize: 14, marginBottom: 14 }}>
            Vous avez reçu un code d&apos;accès de l&apos;administration ?
            Le code seul suffit : la formation incluse est déjà réglée.
          </p>
          <div className="ha-champ">
            <input autoComplete="one-time-code" placeholder="Votre code d'accès"
              value={codeAcces} onChange={(e) => setCodeAcces(e.target.value)} />
          </div>
          <button type="submit" className="ha-btn" disabled={busy}>
            {busy ? "Vérification du code…" : "Accéder à mon espace"}
          </button>
          <button type="button" className="ha-lien-discret"
            onClick={() => { setCodeVisible(false); setMsg(""); }}>
            Retour à la connexion par e-mail
          </button>
        </form>
      ) : verification ? (
        <div>
          <div className="ha-champ">
            <input inputMode="numeric" autoComplete="one-time-code"
              placeholder="Code de vérification reçu par e-mail"
              value={codeVerif} onChange={(e) => setCodeVerif(e.target.value)} />
          </div>
          <button type="button" className="ha-btn" disabled={busy} onClick={verifier}>
            {busy ? "Vérification…" : "Valider mon compte"}
          </button>
        </div>
      ) : (
        <form onSubmit={onglet === "connexion" ? connecter : inscrire}>
          {onglet === "inscription" && (
            <div className="ha-champ">
              <input autoComplete="name" placeholder="Nom complet"
                value={nom} onChange={(e) => setNom(e.target.value)} />
            </div>
          )}
          <div className="ha-champ">
            <input type="email" autoComplete="email" placeholder="Email ou téléphone"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="ha-champ ha-pw">
            <input type={montre ? "text" : "password"}
              autoComplete={onglet === "connexion" ? "current-password" : "new-password"}
              placeholder="Mot de passe" value={password}
              onChange={(e) => setPassword(e.target.value)} />
            <Oeil montre={montre} onClick={() => setMontre(!montre)} />
          </div>
          {onglet === "connexion" ? (
            <button type="button" className="ha-oublie" onClick={motDePasseOublie}>
              Mot de passe oublié ?
            </button>
          ) : (
            <label className="ha-conditions">
              <input type="checkbox" checked={conditions}
                onChange={(e) => setConditions(e.target.checked)} />
              <span>J&apos;accepte les <a href="/conditions">conditions
                d&apos;utilisation</a> et la <a href="/confidentialite">politique
                de confidentialité</a> de HICFND ACADEMIA.</span>
            </label>
          )}
          <button type="submit" className="ha-btn" disabled={busy}>
            {busy
              ? (onglet === "connexion" ? "Connexion…" : "Inscription en cours…")
              : (onglet === "connexion" ? "Se connecter" : "Créer mon compte")}
          </button>
        </form>
      )}

      {!embarquee && !codeVisible && (
        <>
          <div className="ha-ou">ou</div>
          <button type="button" className="ha-google" onClick={google} disabled={busy}>
            <GoogleG /> Continuer avec Google
          </button>
        </>
      )}
      {!codeVisible && (
        <button type="button" className="ha-lien-discret"
          onClick={() => { setCodeVisible(true); setMsg(""); }}>
          J&apos;ai un code d&apos;accès
        </button>
      )}
      {msg && <p className="ha-msg" role="status">{msg}</p>}
      <div className="ha-pied">
        <span />
        <button type="button" className="ha-passer" onClick={onPasser}>Passer</button>
      </div>
    </section>
  );
}

function EnteteApp({ moi, onConnexion }: { moi: Moi | null; onConnexion?: () => void }) {
  return (
    <header className="ha-entete">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="crest" src={LOGO_ACADEMIA} alt="Logo HICFND ACADEMIA" />
      <span><b>HICFND</b><small>ACADEMIA</small></span>
      {moi?.connecte ? (
        <a className="ha-cloche" href="/mon-espace?vue=notifications"
          aria-label="Notifications">
          <Cloche />
        </a>
      ) : (
        <button type="button" className="ha-cloche" aria-label="Se connecter"
          onClick={onConnexion}><Cloche /></button>
      )}
    </header>
  );
}
function Cloche() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15zM10 21a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}

function CarteCours({ f, inscrit, admin }: {
  f: Formation; inscrit?: boolean; admin?: boolean;
}) {
  const titre = titreComplet(f.slug, f.titre);
  return (
    <a className="ha-cours" href={inscrit ? `/salles/${f.slug}` : `/formations/${f.slug}`}>
      <span className="vis"><CourseVisual slug={f.slug} titre={titre} /></span>
      <span style={{ minWidth: 0 }}>
        <b>{titre}</b>
        <small>{domaineDe(f.slug)}
          {f.lecons > 0
            ? ` · ${f.modules} module${f.modules > 1 ? "s" : ""} · ${f.lecons} leçon${f.lecons > 1 ? "s" : ""}`
            : " · Leçons à venir"}</small>
        {inscrit && <span className="ha-chip">{admin ? "Salle à gérer" : "Ma salle ouverte"}</span>}
      </span>
      {!inscrit && (
        <span className="prix">
          {f.prixNormal && f.prixNormal > f.prixPromo
            ? <s>{fmt(f.prixNormal)} FCFA</s> : null}
          <strong>{fmt(f.prixPromo)} <em>FCFA</em></strong>
        </span>
      )}
    </a>
  );
}

// Accueil maquette, données réelles : vrai prénom, progression en
// chiffres réels (le suivi leçon par leçon n'est pas enregistré, donc
// aucun pourcentage inventé), formations en cours réelles,
// recommandées = catalogue réel hors formations déjà ouvertes.
function Accueil({ moi, catalogue, erreur, onFormation, onConnexion }: {
  moi: Moi | null; catalogue: Formation[] | null; erreur: boolean;
  onFormation: () => void; onConnexion: () => void;
}) {
  const prenom = (moi?.nom || "").trim().split(" ")[0];
  const enCours = moi?.formations ?? [];
  const slugsEnCours = new Set(enCours.map((f) => f.slug));
  const lecons = enCours.reduce((s, f) => s + (f.lecons ?? 0), 0);
  const certificats = (moi?.certificats ?? []).filter((c) => c.statut === "valide").length;
  const recommandees = (catalogue ?? [])
    .filter((f) => !slugsEnCours.has(f.slug))
    .slice()
    .sort((a, b) => (b.inscrits ?? 0) - (a.inscrits ?? 0))
    .slice(0, 3);
  const ratio = enCours.length ? Math.min(1, certificats / enCours.length) : 0;
  const circonference = 2 * Math.PI * 30;

  return (
    <>
      <EnteteApp moi={moi} onConnexion={onConnexion} />
      <h1 className="ha-bonjour">
        Bonjour{moi?.connecte && prenom ? `, ${prenom}` : ""} 👋
      </h1>
      <p>Continuez votre apprentissage<br />et atteignez vos objectifs !</p>

      <section className="ha-carte ha-progression" aria-label="Ma progression">
        <div>
          <h2>Ma progression</h2>
          {moi?.connecte ? (
            <p className="chiffres">
              <b>{enCours.length}</b> formation{enCours.length > 1 ? "s" : ""} en cours<br />
              <b>{lecons}</b> leçon{lecons > 1 ? "s" : ""} publiée{lecons > 1 ? "s" : ""} dans vos salles<br />
              <b>{certificats}</b> certificat{certificats > 1 ? "s" : ""} obtenu{certificats > 1 ? "s" : ""}
            </p>
          ) : (
            <p className="chiffres">Connectez-vous pour suivre votre
              progression réelle, vos salles et vos certificats.</p>
          )}
        </div>
        <div className="ha-anneau" aria-hidden="true">
          <svg width="76" height="76" viewBox="0 0 76 76">
            <circle cx="38" cy="38" r="30" fill="none" stroke="#eee3c6" strokeWidth="7" />
            <circle cx="38" cy="38" r="30" fill="none" stroke="#b8912a" strokeWidth="7"
              strokeLinecap="round" strokeDasharray={circonference}
              strokeDashoffset={circonference * (1 - ratio)}
              transform="rotate(-90 38 38)" />
            <text x="38" y="43" textAnchor="middle" fontSize="15" fontWeight="800"
              fill="#071633">{moi?.connecte ? `${certificats}/${enCours.length}` : "—"}</text>
          </svg>
          <small>certificats / formations</small>
        </div>
      </section>
      {!moi?.connecte && moi !== null && (
        <button type="button" className="ha-btn" style={{ marginTop: 16 }}
          onClick={onConnexion}>Se connecter</button>
      )}

      <section className="ha-section">
        <div className="ha-section-entete">
          <h2 className="ha-section-titre">Mes formations en cours</h2>
          <button type="button" className="ha-voir-tout" onClick={onFormation}>
            Voir tout
          </button>
        </div>
        {moi === null ? (
          <p className="ha-vide">Chargement de votre espace…</p>
        ) : enCours.length ? (
          enCours.slice(0, 3).map((f) => {
            const pub = (catalogue ?? []).find((c) => c.slug === f.slug);
            return (
              <CarteCours key={f.slug} inscrit admin={!!moi.estAdmin}
                f={pub ?? {
                  slug: f.slug, titre: f.titre, description: null,
                  prixNormal: null, prixPromo: 0,
                  modules: f.modules ?? 0, lecons: f.lecons ?? 0,
                }} />
            );
          })
        ) : (
          <p className="ha-vide">{moi.connecte
            ? "Aucune formation ouverte pour le moment. Choisissez votre première formation ci-dessous."
            : "Vos formations ouvertes apparaîtront ici après votre connexion."}</p>
        )}
      </section>

      <section className="ha-section">
        <div className="ha-section-entete">
          <h2 className="ha-section-titre">Recommandées pour vous</h2>
          <button type="button" className="ha-voir-tout" onClick={onFormation}>
            Voir tout
          </button>
        </div>
        {catalogue === null ? (
          <p className="ha-vide">Chargement des formations…</p>
        ) : recommandees.length ? (
          recommandees.map((f) => <CarteCours key={f.slug} f={f} />)
        ) : (
          <p className="ha-vide">{erreur
            ? "Catalogue momentanément indisponible, réessayez dans un instant."
            : "Vous avez déjà accès à toutes les formations publiées."}</p>
        )}
      </section>
    </>
  );
}

// Formation maquette : recherche, Toutes / Populaires (inscriptions
// réelles) / Nouveautés (fin du catalogue d'abord, aucune date
// inventée) / Catégories réelles, cartes réelles aux prix exacts.
function FormationEcran({ moi, catalogue, erreur }: {
  moi: Moi | null; catalogue: Formation[] | null; erreur: boolean;
}) {
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<"toutes" | "populaires" | "nouveautes" | "categories">("toutes");
  const [categorie, setCategorie] = useState("");
  const slugsEnCours = new Set((moi?.formations ?? []).map((f) => f.slug));
  const categories = useMemo(
    () => [...new Set((catalogue ?? []).map((f) => domaineDe(f.slug)))],
    [catalogue]);

  const liste = useMemo(() => {
    let rows = (catalogue ?? []).slice();
    if (filtre === "populaires") {
      rows.sort((a, b) => (b.inscrits ?? 0) - (a.inscrits ?? 0));
    } else if (filtre === "nouveautes") {
      rows.reverse();
    } else if (filtre === "categories" && categorie) {
      rows = rows.filter((f) => domaineDe(f.slug) === categorie);
    }
    const q = recherche.trim().toLowerCase();
    if (q) {
      rows = rows.filter((f) =>
        `${titreComplet(f.slug, f.titre)} ${f.titre} ${domaineDe(f.slug)} ${f.description ?? ""}`
          .toLowerCase().includes(q));
    }
    return rows;
  }, [catalogue, filtre, categorie, recherche]);

  return (
    <>
      <header className="ha-entete">
        <h1 className="ha-h1" style={{ fontSize: 30 }}>Formations</h1>
        <button type="button" className="ha-cloche" aria-label="Catégories"
          onClick={() => setFiltre("categories")}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12M20 17h0" />
            <circle cx="16" cy="7" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="17" r="2" />
          </svg>
        </button>
      </header>

      <label className="ha-recherche">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" />
        </svg>
        <input placeholder="Rechercher une formation" value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          aria-label="Rechercher une formation" />
      </label>

      <div className="ha-filtres" role="tablist" aria-label="Filtrer les formations">
        {([
          ["toutes", "Toutes"], ["populaires", "Populaires"],
          ["nouveautes", "Nouveautés"], ["categories", "Catégories"],
        ] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={filtre === id}
            className={filtre === id ? "on" : undefined}
            onClick={() => setFiltre(id)}>{label}</button>
        ))}
      </div>

      {filtre === "categories" && (
        <div className="ha-categories">
          <button type="button" className={!categorie ? "on" : undefined}
            onClick={() => setCategorie("")}>Toutes les catégories</button>
          {categories.map((c) => (
            <button key={c} type="button"
              className={categorie === c ? "on" : undefined}
              onClick={() => setCategorie(c)}>{c}</button>
          ))}
        </div>
      )}

      <section className="ha-section" style={{ marginTop: 18 }}>
        {catalogue === null ? (
          <p className="ha-vide">Chargement des formations…</p>
        ) : liste.length ? (
          liste.map((f) => (
            <CarteCours key={f.slug} f={f}
              inscrit={slugsEnCours.has(f.slug)} admin={!!moi?.estAdmin} />
          ))
        ) : (
          <p className="ha-vide">{erreur
            ? "Catalogue momentanément indisponible, réessayez dans un instant."
            : "Aucune formation ne correspond à votre recherche."}</p>
        )}
      </section>
    </>
  );
}
