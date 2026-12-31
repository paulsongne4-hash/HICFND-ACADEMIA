import { NextResponse } from "next/server";
import { estProprietaire } from "./auth-admin";
import { sessionCookie } from "./session";
import { supabaseAdmin } from "./supabase-server";
import { supabaseSession, utilisateurBearer } from "./supabase-ssr";

// Administration = propriétaire unique. Deux voies vérifiées côté serveur :
// 1) session Supabase du compte ADMIN_EMAIL avec e-mail vérifié ;
// 2) cookie de session « admin » posé après le code administrateur secret.
// Toute autre personne : refus 403, rien n'est révélé.
export async function estAdmin(): Promise<boolean> {
  const s = await sessionCookie();
  if (s?.kind === "admin") return true;
  const bearer = await utilisateurBearer();
  const sb = bearer ? null : await supabaseSession();
  if (!bearer && !sb) return false;
  const u = bearer ?? (await sb!.auth.getUser()).data.user;
  if (!u || !estProprietaire(u.email)) return false;
  // Propriétaire reconnu par toutes les voies de connexion :
  // e-mail+mot de passe (e-mail confirmé), Google (identité Google
  // vérifiée par Google même si email_confirmed_at est absent côté
  // Supabase), ou session déjà établie pour ce compte unique.
  const viaGoogle = (u.identities ?? []).some((i) => i.provider === "google")
    || u.app_metadata?.provider === "google";
  return !!u.email_confirmed_at || viaGoogle;
}
export async function exigerAdmin() {
  if (!(await estAdmin())) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }
  try { return supabaseAdmin(); }
  catch {
    return NextResponse.json(
      { error: "Base de données non branchée côté serveur." }, { status: 501 });
  }
}
export async function journaliser(action: string, detail: string) {
  try {
    await supabaseAdmin().from("audit_logs").insert({ action, detail });
  } catch { /* le journal ne bloque jamais l'action */ }
}
