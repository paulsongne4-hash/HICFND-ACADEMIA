import { NextResponse } from "next/server";
import { estAdmin } from "@/lib/admin-guard";
import { sessionCookie } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";
import { supabaseSession, utilisateurBearer } from "@/lib/supabase-ssr";

export const dynamic = "force-dynamic";

// Contenu d'une salle pour l'application embarquée (et tout client API).
// Mêmes règles que la page /salles/[slug] : propriétaire = tout ;
// membre = inscription active à la formation ou VIP ; banni = rien.
// Lecture seule : modules et leçons PUBLIÉS uniquement.
export async function GET(req: Request) {
  const slug = (new URL(req.url).searchParams.get("slug") ?? "").trim();
  if (!slug) {
    return NextResponse.json({ error: "Salle (slug) requise." }, { status: 400 });
  }
  const admin = await estAdmin();
  let profileId: string | null = null;
  const bearer = await utilisateurBearer();
  if (bearer) profileId = bearer.id;
  if (!profileId) {
    const sb = await supabaseSession();
    if (sb) {
      const { data } = await sb.auth.getUser();
      if (data.user) profileId = data.user.id;
    }
  }
  if (!profileId) {
    const s = await sessionCookie();
    if (s?.kind === "code") profileId = s.pid;
  }
  if (!admin && !profileId) {
    return NextResponse.json(
      { error: "Connectez-vous pour ouvrir votre salle." },
      { status: 401 },
    );
  }
  let db;
  try {
    db = supabaseAdmin();
  } catch {
    return NextResponse.json(
      { error: "Base de données non branchée côté serveur." },
      { status: 501 },
    );
  }
  const { data: course } = await db
    .from("courses")
    .select("id,slug,titre")
    .eq("slug", slug)
    .maybeSingle();
  if (!course) {
    return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
  }
  let autorise = admin;
  if (!autorise && profileId) {
    const { data: profil } = await db
      .from("profiles")
      .select("vip,statut")
      .eq("id", profileId)
      .maybeSingle();
    if (profil && profil.statut !== "banni") {
      if (profil.vip) autorise = true;
      else {
        const { data: enr } = await db
          .from("enrollments")
          .select("course_id")
          .eq("profile_id", profileId)
          .eq("course_id", course.id)
          .eq("statut", "actif")
          .maybeSingle();
        autorise = !!enr;
      }
    }
  }
  if (!autorise) {
    return NextResponse.json(
      { error: "Cette salle est réservée aux membres inscrits à cette formation." },
      { status: 403 },
    );
  }
  const { data: mods } = await db
    .from("modules")
    .select("id,titre,epingle")
    .eq("course_id", course.id)
    .eq("publie", true)
    .order("epingle", { ascending: false })
    .order("ordre");
  const modules = mods ?? [];
  let lessons: {
    id: string; module_id: string; titre: string;
    contenu: string | null; epingle: boolean;
  }[] = [];
  if (modules.length) {
    const { data: les } = await db
      .from("lessons")
      .select("id,module_id,titre,contenu,epingle")
      .in("module_id", modules.map((m) => m.id))
      .eq("publie", true)
      .order("ordre");
    lessons = les ?? [];
  }
  return NextResponse.json({
    admin,
    course: { slug: course.slug, titre: course.titre },
    modules: modules.map((m) => ({
      id: m.id,
      titre: m.titre,
      epingle: !!m.epingle,
      lecons: lessons
        .filter((l) => l.module_id === m.id)
        .map((l) => ({
          id: l.id, titre: l.titre, contenu: l.contenu, epingle: !!l.epingle,
        })),
    })),
  });
}
