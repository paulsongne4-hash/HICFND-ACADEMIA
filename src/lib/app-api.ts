"use client";
import { supabaseBrowser } from "@/lib/supabase-browser";

// Application embarquée (Capacitor, assets locaux) + PWA :
// - Sur le site / la PWA (même origine), les appels API restent relatifs.
// - Dans l'application Android embarquée (origine capacitor:// ou
//   http://localhost servie depuis les assets locaux), les données
//   dynamiques viennent de l'API de production, sans navigation
//   navigateur externe. L'authentification voyage en en-tête
//   (jeton Supabase ou jeton de code d'accès), jamais en cookie tiers.
export const API_PRODUCTION = "https://hicfnd-academia.vercel.app";
const CLE_JETON_CODE = "hicfnd-jeton-code-acces";

type CapacitorGlobal = {
  Capacitor?: { isNativePlatform?: () => boolean };
};

export function estApplicationEmbarquee(): boolean {
  if (typeof window === "undefined") return false;
  const cap = (window as unknown as CapacitorGlobal).Capacitor;
  if (cap?.isNativePlatform?.()) return true;
  const { protocol, hostname } = window.location;
  if (protocol === "capacitor:" || protocol === "file:") return true;
  // Capacitor Android sert les assets locaux depuis https://localhost :
  // jamais une origine du site web ni du serveur de développement.
  if (hostname === "localhost" && protocol === "https:") return true;
  return (
    hostname === "127.0.0.1" &&
    window.location.port !== "3000" &&
    sessionStorage.getItem("hicfnd-mode-app") === "1"
  );
}

export function baseApi(): string {
  return estApplicationEmbarquee() ? API_PRODUCTION : "";
}

export function enregistrerJetonCode(jeton: string) {
  try { localStorage.setItem(CLE_JETON_CODE, jeton); } catch { /* stockage plein */ }
}
export function effacerJetonCode() {
  try { localStorage.removeItem(CLE_JETON_CODE); } catch { /* ignore */ }
}

// Appel API authentifié : cookie de session sur le web (même origine),
// jeton Bearer Supabase ou jeton de code d'accès dans l'app embarquée.
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  // En-têtes limités à ceux autorisés par le CORS de l'API de
  // production (Authorization, X-Hicfnd-Session) : aucun autre.
  if (estApplicationEmbarquee()) {
    const sb = supabaseBrowser();
    const { data } = sb
      ? await sb.auth.getSession().catch(() => ({ data: { session: null } }))
      : { data: { session: null } };
    if (data.session?.access_token) {
      headers.set("Authorization", `Bearer ${data.session.access_token}`);
    } else {
      try {
        const jeton = localStorage.getItem(CLE_JETON_CODE);
        if (jeton) headers.set("x-hicfnd-session", jeton);
      } catch { /* ignore */ }
    }
  }
  return fetch(`${baseApi()}${path}`, {
    ...init,
    headers,
    credentials: estApplicationEmbarquee() ? "omit" : "include",
    cache: "no-store",
  });
}
