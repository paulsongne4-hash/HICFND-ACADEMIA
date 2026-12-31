import { NextResponse } from "next/server";
import { exigerAdmin, journaliser } from "@/lib/admin-guard";

// Propriétaire uniquement : publier/modifier formations et prix,
// poster/épingler du contenu dans les salles (modules + leçons).
export async function GET() {
  const db = await exigerAdmin();
  if (db instanceof NextResponse) return db;
  const { data: formations } = await db.from("courses")
    .select("id,slug,titre,description,prix_normal,prix_promo,publie,ordre").order("ordre");
  const { data: modules } = await db.from("modules")
    .select("id,course_id,titre,epingle,publie,ordre").order("ordre");
  return NextResponse.json({ formations: formations ?? [], modules: modules ?? [] });
}
export async function POST(req: Request) {
  const db = await exigerAdmin();
  if (db instanceof NextResponse) return db;
  const body = await req.json().catch(() => null);
  const action = body?.action;

  if (action === "formation") {
    const slug = typeof body.slug === "string" ? body.slug.trim() : "";
    const titre = typeof body.titre === "string" ? body.titre.trim() : "";
    const prixPromo = Number(body.prix_promo);
    if (!slug || !titre || !Number.isFinite(prixPromo) || prixPromo < 0) {
      return NextResponse.json({ error: "Slug, titre et prix promo valides requis." }, { status: 400 });
    }
    // Description : mise à jour UNIQUEMENT si le champ est envoyé.
    // Masquer/publier ne doit jamais effacer la description existante.
    const ligne: Record<string, unknown> = {
      slug, titre, prix_promo: prixPromo,
      prix_normal: body.prix_normal === null || body.prix_normal === ""
        ? null : Number(body.prix_normal),
      publie: body.publie !== false,
      ordre: Number(body.ordre ?? 99),
    };
    if (typeof body.description === "string") {
      ligne.description = body.description.trim() || null;
    }
    const { error } = await db.from("courses").upsert(ligne, { onConflict: "slug" });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await journaliser("formation_modifiee", slug);
    return NextResponse.json({ ok: true });
  }

  if (action === "supprimer") {
    const slug = typeof body.slug === "string" ? body.slug.trim() : "";
    if (!slug) return NextResponse.json({ error: "Formation introuvable." }, { status: 400 });
    const { error } = await db.from("courses").delete().eq("slug", slug);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await journaliser("formation_supprimee", slug);
    return NextResponse.json({ ok: true });
  }

  // Vider la salle (lot C) : contenu pédagogique seul ; étudiants,
  // accès, discussion et séances live conservés. Confirmation VIDER
  // exigée côté serveur, propriétaire uniquement (exigerAdmin).
  if (action === "vider-salle") {
    const slug = typeof body.slug === "string" ? body.slug.trim() : "";
    if (body.confirmation !== "VIDER") {
      return NextResponse.json({ error: "Écrivez VIDER pour confirmer." }, { status: 400 });
    }
    const { data: course } = await db.from("courses").select("id")
      .eq("slug", slug).maybeSingle();
    if (!course) {
      return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
    }
    const { data: mods } = await db.from("modules").select("id")
      .eq("course_id", course.id);
    const moduleIds = (mods ?? []).map((m) => m.id);
    let lessons = 0;
    if (moduleIds.length) {
      const { data: supprimees, error: e1 } = await db.from("lessons")
        .delete().in("module_id", moduleIds).select("id");
      if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });
      lessons = supprimees?.length ?? 0;
    }
    const { data: modulesSupprimes, error: e2 } = await db.from("modules")
      .delete().eq("course_id", course.id).select("id");
    if (e2) return NextResponse.json({ error: e2.message }, { status: 500 });
    await journaliser("salle_videe", slug);
    return NextResponse.json({
      ok: true, modules: modulesSupprimes?.length ?? 0, lessons,
    });
  }

  if (action === "contenu") {
    const courseId = typeof body.course_id === "string" ? body.course_id : "";
    const titre = typeof body.titre === "string" ? body.titre.trim() : "";
    const contenu = typeof body.contenu === "string" ? body.contenu.trim() : "";
    if (!courseId || !titre) {
      return NextResponse.json({ error: "Formation et titre du contenu requis." }, { status: 400 });
    }
    const { data: mod, error: e1 } = await db.from("modules").insert({
      course_id: courseId, titre, epingle: !!body.epingle, publie: true,
    }).select("id").single();
    if (e1 || !mod) return NextResponse.json({ error: e1?.message ?? "Erreur" }, { status: 500 });
    if (contenu) {
      await db.from("lessons").insert({
        module_id: mod.id, titre, contenu, epingle: !!body.epingle, publie: true,
      });
    }
    await journaliser("contenu_salle", `${titre} · formation ${courseId}`);
    return NextResponse.json({ ok: true });
  }

  if (action === "epingler") {
    const id = typeof body.id === "string" ? body.id : "";
    if (!id) return NextResponse.json({ error: "Contenu introuvable." }, { status: 400 });
    const { error } = await db.from("modules")
      .update({ epingle: !!body.epingle }).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
}
