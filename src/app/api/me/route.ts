import { NextResponse } from "next/server";
import { estAdmin } from "@/lib/admin-guard";
import { sessionCookie } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";
import { supabaseSession, utilisateurBearer } from "@/lib/supabase-ssr";

// État de connexion réel : session Supabase (cookies SSR) OU session par
// code d'accès (cookie signé). Sert au header, à Mon espace et à l'entrée
// discrète « Gestion de l'académie » (propriétaire uniquement).
export async function GET() {
  const admin = await estAdmin();
  let nom: string | null = null, email: string | null = null;
  let via: string | null = null, profileId: string | null = null;

  const bearer = await utilisateurBearer();
  if (bearer) {
    via = "compte"; profileId = bearer.id;
    email = bearer.email ?? null;
    nom = (bearer.user_metadata?.nom_complet as string) || email;
  }
  const sb = via ? null : await supabaseSession();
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

  let formations: { slug: string; titre: string; modules?: number; lecons?: number }[] = [];
  let certificats: { numero: string; formation: string; statut: string; created_at: string }[] = [];
  let paiements: { montant: number; statut: string; reference: string | null; created_at: string }[] = [];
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
          .select("id,slug,titre").order("ordre");
        formations = cs ?? [];
        vip = true;
      } else {
        const { data: enr } = await db.from("enrollments")
          .select("course_id").eq("profile_id", profileId).eq("statut", "actif");
        const ids = (enr ?? []).map((r) => r.course_id);
        if (ids.length) {
          const { data: cs } = await db.from("courses")
            .select("id,slug,titre").in("id", ids).order("ordre");
          formations = cs ?? [];
        }
        // VIP : toutes les formations actuelles et futures.
        if (vip) {
          const { data: cs } = await db.from("courses")
            .select("id,slug,titre").eq("publie", true).order("ordre");
          if (cs?.length) formations = cs;
        }
      }
    }
    // Comptes réels modules/leçons publiés par formation accessible.
    const fids = (formations as { id?: string }[]).map((f) => f.id).filter(Boolean) as string[];
    if (fids.length) {
      const { data: mods } = await db.from("modules")
        .select("id,course_id").in("course_id", fids).eq("publie", true);
      const parCours = new Map<string, string>();
      const compteMod = new Map<string, number>();
      (mods ?? []).forEach((m) => {
        parCours.set(m.id, m.course_id);
        compteMod.set(m.course_id, (compteMod.get(m.course_id) ?? 0) + 1);
      });
      const compteLec = new Map<string, number>();
      if (mods?.length) {
        const { data: lecs } = await db.from("lessons")
          .select("module_id").in("module_id", mods.map((m) => m.id)).eq("publie", true);
        (lecs ?? []).forEach((l) => {
          const cid = parCours.get(l.module_id);
          if (cid) compteLec.set(cid, (compteLec.get(cid) ?? 0) + 1);
        });
      }
      formations = (formations as { id?: string; slug: string; titre: string }[]).map((f) => ({
        slug: f.slug, titre: f.titre,
        modules: f.id ? compteMod.get(f.id) ?? 0 : 0,
        lecons: f.id ? compteLec.get(f.id) ?? 0 : 0,
      }));
    }
    if (profileId) {
      const [{ data: certs }, { data: ords }] = await Promise.all([
        db.from("certificates").select("numero,course_id,statut,created_at")
          .eq("profile_id", profileId).order("created_at", { ascending: false }),
        db.from("orders").select("montant,statut,reference,created_at")
          .eq("profile_id", profileId).order("created_at", { ascending: false }).limit(50),
      ]);
      const cids = [...new Set((certs ?? []).map((c) => c.course_id).filter(Boolean))];
      const titres = new Map<string, string>();
      if (cids.length) {
        const { data: cs } = await db.from("courses").select("id,titre").in("id", cids);
        (cs ?? []).forEach((c) => titres.set(c.id as string, c.titre as string));
      }
      certificats = (certs ?? []).map((c) => ({
        numero: c.numero as string,
        formation: titres.get(c.course_id as string) ?? "Formation HICFND ACADEMIA",
        statut: c.statut as string, created_at: c.created_at as string,
      }));
      paiements = (ords ?? []).map((o) => ({
        montant: Number(o.montant), statut: o.statut as string,
        reference: (o.reference as string | null) ?? null,
        created_at: o.created_at as string,
      }));
    }
  } catch { /* profil pas encore créé : l'état de connexion reste vrai */ }
  if (admin && !formations.length) {
    vip = true;
    try {
      const { data: cs } = await supabaseAdmin().from("courses")
        .select("id,slug,titre").order("ordre");
      formations = cs ?? [];
    } catch { /* base injoignable : gestion reste accessible */ }
  }
  return NextResponse.json({
    connecte: true, via, nom, email, estAdmin: admin, proprietaire: admin,
    certifie, vip, formations, certificats, paiements,
  });
}
