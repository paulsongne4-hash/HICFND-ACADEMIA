import { NextResponse } from "next/server";
import { supabaseSession } from "@/lib/supabase-ssr";

// Retour Google / lien e-mail : échange du code contre une session cookies
// SSR, puis direction l'espace membre. En cas d'échec, retour propre à la
// page de connexion avec un message, jamais une page technique brute.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") || "/mon-espace";
  const sb = await supabaseSession();
  if (sb && code) {
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }
  if (sb) {
    const { data } = await sb.auth.getUser();
    if (data.user) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(
    new URL("/connexion?erreur=confirmation", url.origin));
}
