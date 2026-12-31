"use client";
import { useEffect, useState, type ReactNode } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

// Session partagée : UN seul appel /api/me par page, quel que soit le
// nombre de composants qui en ont besoin (header, hero, CTA, espace,
// catalogue…). Le résultat est mis en cache mémoire et diffusé.
export type FormationMoi = {
  slug: string; titre: string;
  modules?: number; lecons?: number;
};
export type Moi = {
  connecte: boolean;
  via?: string | null;
  nom?: string | null;
  email?: string | null;
  estAdmin?: boolean;
  proprietaire?: boolean;
  certifie?: boolean;
  vip?: boolean;
  formations?: FormationMoi[];
  certificats?: { numero: string; formation: string; statut: string; created_at: string }[];
  paiements?: { montant: number; statut: string; reference?: string | null; created_at: string; selection?: unknown }[];
};

let cache: Moi | null = null;
let enCours: Promise<Moi> | null = null;
const abonnes = new Set<(m: Moi) => void>();

export function fetchMe(force = false): Promise<Moi> {
  if (!force && cache) return Promise.resolve(cache);
  if (!force && enCours) return enCours;
  enCours = fetch("/api/me", { cache: "no-store" })
    .then((r) => r.json().catch(() => ({ connecte: false })))
    .then((d) => {
      cache = d as Moi;
      abonnes.forEach((fn) => fn(cache as Moi));
      return cache;
    })
    .catch(() => {
      cache = { connecte: false };
      return cache;
    })
    .finally(() => { enCours = null; });
  return enCours;
}

export function useMe(): Moi | null {
  const [moi, setMoi] = useState<Moi | null>(cache);
  useEffect(() => {
    let vivant = true;
    const fn = (m: Moi) => { if (vivant) setMoi(m); };
    abonnes.add(fn);
    fetchMe().then(fn);
    // Session Supabase qui change (connexion Google, déconnexion) :
    // on rafraîchit une fois, toujours via le même canal partagé.
    const sb = supabaseBrowser();
    const sub = sb?.auth.onAuthStateChange(() => { fetchMe(true).then(fn); });
    return () => {
      vivant = false;
      abonnes.delete(fn);
      sub?.data.subscription.unsubscribe();
    };
  }, []);
  return moi;
}

export async function deconnexion() {
  try { await supabaseBrowser()?.auth.signOut(); } catch { /* déjà fermée */ }
  await fetch("/api/auth/deconnexion", { method: "POST" }).catch(() => undefined);
  cache = { connecte: false };
  window.location.href = "/";
}

// CTA « Rejoindre / s'inscrire » : connecté → Mon espace (le propriétaire
// y trouve l'accès gestion), jamais un retour à l'inscription.
export function JoinLink({ className, children }: { className?: string; children: ReactNode }) {
  const moi = useMe();
  return (
    <a className={className} href={moi?.connecte ? "/mon-espace" : "/inscription"}>
      {children}
    </a>
  );
}
