import { estAdmin } from "./admin-guard";
import { sessionCookie } from "./session";
import { supabaseSession } from "./supabase-ssr";

// Session réelle côté serveur (compte Supabase, code d'accès ou code
// administrateur). Sert aux redirections inscription/connexion.
export async function sessionServeur(): Promise<{ connecte: boolean; estAdmin: boolean }> {
  const admin = await estAdmin();
  if (admin) return { connecte: true, estAdmin: true };
  const sb = await supabaseSession();
  if (sb) {
    const { data } = await sb.auth.getUser();
    if (data.user) return { connecte: true, estAdmin: false };
  }
  const s = await sessionCookie();
  if (s) return { connecte: true, estAdmin: s.kind === "admin" };
  return { connecte: false, estAdmin: false };
}
