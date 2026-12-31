import { NextResponse } from "next/server";
import { exigerAdmin, journaliser } from "@/lib/admin-guard";
import { BASE_CONNAISSANCES } from "@/lib/base-connaissances";
import { HICFND_SIGNIFICATION, PACKS, SITE_URL } from "@/lib/config";

export const dynamic = "force-dynamic";

// Lot B — données des onglets gestion ajoutés (Packs, Modération,
// Paramètres, Assistant IA, codes d'accès de l'onglet Inscrire).
// Propriétaire uniquement (exigerAdmin : 403 pour toute autre
// personne, rien n'est révélé). Aucun chiffre inventé : chaque
// compteur vient d'une table réelle ou est signalé indisponible.
export async function GET() {
  const db = await exigerAdmin();
  if (db instanceof NextResponse) return db;

  const [packsQ, packCoursesQ, codesQ, messagesQ, coursQ, leconsQ] =
    await Promise.all([
      db.from("packs").select("id,slug,nom,prix,vip").order("prix"),
      db.from("pack_courses").select("pack_id,course_id"),
      db.from("access_codes")
        .select("id,cible,selection,profile_id,revoque,created_at")
        .order("created_at", { ascending: false }).limit(200),
      db.from("messages")
        .select("id,salon,auteur,texte,created_at")
        .order("created_at", { ascending: false }).limit(50),
      db.from("courses").select("id").eq("publie", true),
      db.from("lessons").select("id", { count: "exact", head: true })
        .eq("publie", true),
    ]);

  // Noms des personnes inscrites par code (jamais le code lui-même :
  // seul son hash est stocké, il n'est jamais renvoyé).
  const codes = codesQ.data ?? [];
  const pids = [...new Set(codes.map((c) => c.profile_id).filter(Boolean))];
  const noms = new Map<string, string>();
  if (pids.length) {
    const { data: ps } = await db.from("profiles")
      .select("id,nom,email").in("id", pids);
    (ps ?? []).forEach((p) =>
      noms.set(p.id, `${p.nom}${p.email ? " · " + p.email : ""}`));
  }

  return NextResponse.json({
    packs: packsQ.data ?? [],
    packsErreur: packsQ.error ? packsQ.error.message : null,
    packCourses: packCoursesQ.data ?? [],
    // Prix réellement encaissés au paiement (config) : affichés à côté
    // des prix en base pour ne jamais induire le propriétaire en erreur.
    packsConfig: PACKS,
    codes: codes.map((c) => ({
      id: c.id, cible: c.cible, selection: c.selection,
      revoque: !!c.revoque, created_at: c.created_at,
      membre: c.profile_id ? noms.get(c.profile_id) ?? "—" : "—",
    })),
    codesErreur: codesQ.error ? codesQ.error.message : null,
    // Modération : aucune table de signalements en production.
    // État honnête + messages récents du chat, supprimables.
    signalements: { tablePresente: false },
    messages: messagesQ.data ?? [],
    messagesErreur: messagesQ.error ? messagesQ.error.message : null,
    assistant: {
      passages: BASE_CONNAISSANCES.length,
      sections: new Set(BASE_CONNAISSANCES.map((p) => p.section)).size,
      formationsPubliees: coursQ.error ? null : (coursQ.data ?? []).length,
      leconsPubliees: leconsQ.error ? null : leconsQ.count ?? 0,
    },
    parametres: {
      signification: HICFND_SIGNIFICATION,
      siteUrlConfiguree: !!SITE_URL,
      // Aucune table de réglages du site : pas d'édition fictive.
      tableReglagesPresente: false,
    },
  });
}

export async function POST(req: Request) {
  const db = await exigerAdmin();
  if (db instanceof NextResponse) return db;
  const body = await req.json().catch(() => null);
  const action = body?.action;

  // Enregistrer un pack : prix en base + composition (pack_courses,
  // réellement utilisée à l'ouverture des salles). Le pack VIP couvre
  // toutes les formations : sa composition n'est pas modifiable.
  if (action === "pack") {
    const id = typeof body.id === "string" ? body.id : "";
    const prix = Number(body.prix);
    const courseIds = Array.isArray(body.courseIds)
      ? body.courseIds.filter((c: unknown) => typeof c === "string")
      : [];
    if (!id || !Number.isFinite(prix) || prix < 0) {
      return NextResponse.json(
        { error: "Pack et prix valide requis." }, { status: 400 });
    }
    const { data: pack } = await db.from("packs")
      .select("id,slug,vip").eq("id", id).maybeSingle();
    if (!pack) {
      return NextResponse.json({ error: "Pack introuvable." }, { status: 404 });
    }
    const { error } = await db.from("packs")
      .update({ prix: Math.round(prix) }).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (!pack.vip) {
      await db.from("pack_courses").delete().eq("pack_id", id);
      if (courseIds.length) {
        const { error: e2 } = await db.from("pack_courses")
          .insert(courseIds.map((course_id: string) => ({ pack_id: id, course_id })));
        if (e2) return NextResponse.json({ error: e2.message }, { status: 500 });
      }
    }
    await journaliser("pack_modifie", `${pack.slug} · ${Math.round(prix)} FCFA`);
    return NextResponse.json({ ok: true });
  }

  // Révoquer un code d'accès : la personne ne pourra plus se connecter
  // avec ce code (ses salles déjà ouvertes ne sont pas retirées ici).
  if (action === "revoquer-code") {
    const id = typeof body.id === "string" ? body.id : "";
    if (!id) return NextResponse.json({ error: "Code introuvable." }, { status: 400 });
    const { error } = await db.from("access_codes")
      .update({ revoque: true }).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await journaliser("code_revoque", `code ${id}`);
    return NextResponse.json({ ok: true });
  }

  // Modération du chat : supprimer un message réel.
  if (action === "supprimer-message") {
    const id = typeof body.id === "string" ? body.id : "";
    if (!id) return NextResponse.json({ error: "Message introuvable." }, { status: 400 });
    const { error } = await db.from("messages").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await journaliser("message_supprime", `message ${id}`);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
}
