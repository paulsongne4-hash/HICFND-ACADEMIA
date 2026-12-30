import { supabaseAdmin } from "./supabase-server";

// Sélection incluse d'un code d'accès / d'une inscription directe :
// { courses: [slugs], pack: slug|null, nom?, email?, telephone? }
export type Selection = {
  courses?: string[]; pack?: string | null;
  nom?: string; email?: string; telephone?: string;
};

// Ouvre uniquement la sélection incluse. Source 'admin' pour l'inscription
// directe, 'achat'/'pack'/'vip' pour un paiement SasPay confirmé serveur.
// Pack intégral (vip) : toutes les formations + statut VIP certifié.
export async function ouvrirSelection(
  profileId: string, sel: Selection,
  source: "admin" | "achat" | "pack" | "vip" = "admin",
) {
  const db = supabaseAdmin();
  const slugs = new Set(sel.courses ?? []);
  let vip = false;
  if (sel.pack) {
    const { data: pack } = await db.from("packs")
      .select("id,vip").eq("slug", sel.pack).maybeSingle();
    if (pack) {
      vip = !!pack.vip;
      if (vip) {
        const { data: all } = await db.from("courses").select("slug");
        (all ?? []).forEach((c) => slugs.add(c.slug));
      } else {
        const { data: pc } = await db.from("pack_courses")
          .select("course_id").eq("pack_id", pack.id);
        const ids = (pc ?? []).map((r) => r.course_id);
        if (ids.length) {
          const { data: cs } = await db.from("courses")
            .select("slug").in("id", ids);
          (cs ?? []).forEach((c) => slugs.add(c.slug));
        }
      }
    }
  }
  if (slugs.size) {
    const { data: courses } = await db.from("courses")
      .select("id").in("slug", [...slugs]);
    const rows = (courses ?? []).map((c) => ({
      profile_id: profileId, course_id: c.id, source, statut: "actif",
    }));
    if (rows.length) {
      await db.from("enrollments").upsert(rows, {
        onConflict: "profile_id,course_id",
      });
    }
  }
  if (vip) await db.from("profiles").update({ vip: true }).eq("id", profileId);
  return { formations: slugs.size, vip };
}
