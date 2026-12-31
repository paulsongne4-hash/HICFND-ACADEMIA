import { NextResponse } from "next/server";
import { estAdmin } from "@/lib/admin-guard";
import { sessionCookie } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";
import { supabaseSession } from "@/lib/supabase-ssr";

// État de connexion réel : session Supabase (cookies SSR) OU session par
// code d'accès (cookie signé). Sert au header, à Mon espace et à l'entrée
// discrète « Gestion de l'académie » (propriétaire uniquement).
export async function GET() {
  const admin = await estAdmin();
  let nom: string | null = null, email: string | null = null;
  let via: string | null = null, profileId: string | null = null;

  const sb = await supabaseSession();
  if (sb) {
    const { data } = await sb.auth.getUser();
    if (data.user) {
      via = "compte"; profileId = data.user.id;
      email = data.user.email ?? null;
      nom = (data.user.user_metadata?.nom_complet as string) || email;
    }
  }
  const s = await sessionCookie();
  if (!via && s?.kind === "code") { via = "code"; profileId = s.pid; }
  if (!via && s?.kind === "admin") { via = "admin"; }
  if (!via) return NextResponse.json({ connecte: false, estAdmin: false });

  let formations: { slug: string; titre: string }[] = [];
  let certifie = false, vip = false;
  try {
    const db = supabaseAdmin();
    if (profileId) {
      const { data: p } = await db.from("profiles")
        .select("nom,email,certifie,vip").eq("id", profileId).maybeSingle();
      if (p) {
        nom = p.nom || nom; email = p.email || email;
        certifie = !!p.certifie; vip = !!p.vip;
      }
      if (admin) {
        // Propriétaire : accès à TOUTES les formations et toutes les
        // salles, même vides, sans inscription ni paiement.
        const { data: cs } = await db.from("courses")
          .select("slug,titre").order("ordre");
        formations = cs ?? [];
        vip = true;
      } else {
        const { data: enr } = await db.from("enrollments")
          .select("course_id").eq("profile_id", profileId).eq("statut", "actif");
        const ids = (enr ?? []).map((r) => r.course_id);
        if (ids.length) {
          const { data: cs } = await db.from("courses")
            .select("slug,titre").in("id", ids).order("ordre");
          formations = cs ?? [];
        }
        // VIP : toutes les formations actuelles et futures.
        if (vip) {
          const { data: cs } = await db.from("courses")
            .select("slug,titre").eq("publie", true).order("ordre");
          if (cs?.length) formations = cs;
        }
      }
    }
  } catch { /* profil pas encore créé : l'état de connexion reste vrai */ }
  if (admin && !formations.length) {
    vip = true;
    try {
      const { data: cs } = await supabaseAdmin().from("courses")
        .select("slug,titre").order("ordre");
      formations = cs ?? [];
    } catch { /* base injoignable : gestion reste accessible */ }
  }
  return NextResponse.json({
    connecte: true, via, nom, email, estAdmin: admin, proprietaire: admin,
    certifie, vip, formations,
  });
}
