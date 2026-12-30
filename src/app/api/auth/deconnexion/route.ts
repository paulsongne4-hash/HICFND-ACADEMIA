import { NextResponse } from "next/server";
import { COOKIE_EFFACE } from "@/lib/session";

// Efface la session par code d'accès / code administrateur. La session
// Supabase est fermée côté navigateur (signOut) par le bouton Déconnexion.
export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_EFFACE);
  return res;
}
