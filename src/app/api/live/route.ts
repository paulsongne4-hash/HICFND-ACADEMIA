import { NextResponse } from "next/server";
import { journaliser } from "@/lib/admin-guard";
import {
  CHAMPS_SEANCE,
  autoriseSalle,
  dbOu501,
  identite,
  reponseMigration,
  sallesAccessibles,
  tableLiveAbsente,
  type Db,
} from "./_lib";

export const dynamic = "force-dynamic";

// Séances live d'une salle (migration 0003). Lecture : propriétaire ou
// membre inscrit actif / VIP de la salle. Écriture : propriétaire seul.
// Table absente => 501 honnête « migration requise », aucun faux direct.

function erreurDb(error: unknown) {
  if (tableLiveAbsente(error)) return reponseMigration();
  const m = (error as { message?: string })?.message ?? "Erreur serveur.";
  return NextResponse.json({ error: m }, { status: 500 });
}

export async function GET(req: Request) {
  const db = dbOu501();
  if (db instanceof NextResponse) return db;
  const { admin, profileId } = await identite();
  const url = new URL(req.url);

  // Bandeau global : séances en direct + prochaines des salles accessibles.
  if (url.searchParams.get("toutes") === "1") {
    try {
      const accessibles = await sallesAccessibles(db, admin, profileId);
      if (accessibles !== null && accessibles.length === 0) {
        return NextResponse.json({ admin, seances: [] });
      }
      let q = db
        .from("live_sessions")
        .select(CHAMPS_SEANCE)
        .in("statut", ["en_direct", "programme"])
        .gte("debut", new Date(Date.now() - 12 * 3600_000).toISOString())
        .order("debut")
        .limit(50);
      if (accessibles !== null) q = q.in("course_id", accessibles);
      const { data, error } = await q;
      if (error) return erreurDb(error);
      const seances = data ?? [];
      const { data: cours } = await db
        .from("courses")
        .select("id,slug,titre")
        .in("id", [...new Set(seances.map((s) => s.course_id))]);
      const parId = new Map((cours ?? []).map((c) => [c.id, c]));
      return NextResponse.json({
        admin,
        seances: seances.map((s) => ({
          ...s,
          slug: parId.get(s.course_id)?.slug ?? null,
          formation: parId.get(s.course_id)?.titre ?? null,
        })),
      });
    } catch (e) {
      return erreurDb(e);
    }
  }

  const slug = (url.searchParams.get("slug") ?? "").trim();
  if (!slug) {
    return NextResponse.json({ error: "Salle (slug) requise." }, { status: 400 });
  }
  try {
    const { data: course } = await db
      .from("courses")
      .select("id,slug,titre")
      .eq("slug", slug)
      .maybeSingle();
    if (!course) {
      return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
    }
    if (!(await autoriseSalle(db, course.id, admin, profileId))) {
      return NextResponse.json(
        { error: "Cette salle est réservée aux membres inscrits à cette formation." },
        { status: 403 },
      );
    }
    const { data, error } = await db
      .from("live_sessions")
      .select(CHAMPS_SEANCE)
      .eq("course_id", course.id)
      .order("debut", { ascending: false })
      .limit(50);
    if (error) return erreurDb(error);
    return NextResponse.json({
      admin,
      course: { id: course.id, slug: course.slug, titre: course.titre },
      seances: data ?? [],
    });
  } catch (e) {
    return erreurDb(e);
  }
}

function lireDebutDuree(body: Record<string, unknown>) {
  const debut = typeof body.debut === "string" ? new Date(body.debut) : null;
  const duree = Number(body.duree_min ?? body.duree ?? 60);
  if (!debut || Number.isNaN(debut.getTime())) return null;
  if (!Number.isFinite(duree) || duree < 5 || duree > 480) return null;
  return { debut: debut.toISOString(), duree_min: Math.round(duree) };
}

async function seanceParId(db: Db, id: string) {
  const { data, error } = await db
    .from("live_sessions")
    .select(CHAMPS_SEANCE)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function POST(req: Request) {
  const { admin } = await identite();
  if (!admin) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }
  const db = dbOu501();
  if (db instanceof NextResponse) return db;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const action = typeof body?.action === "string" ? body.action : "";
  if (!body) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });

  try {
    if (action === "programmer") {
      const titre = typeof body.titre === "string" ? body.titre.trim() : "";
      const quand = lireDebutDuree(body);
      if (!titre || titre.length > 160 || !quand) {
        return NextResponse.json(
          { error: "Titre (160 caractères max), date/heure et durée (5 à 480 min) valides requis." },
          { status: 400 },
        );
      }
      let courseId = typeof body.course_id === "string" ? body.course_id : "";
      if (!courseId && typeof body.slug === "string") {
        const { data: c } = await db.from("courses").select("id")
          .eq("slug", body.slug.trim()).maybeSingle();
        courseId = c?.id ?? "";
      }
      if (!courseId) {
        return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
      }
      const { data, error } = await db.from("live_sessions").insert({
        course_id: courseId, titre, debut: quand.debut,
        duree_min: quand.duree_min, statut: "programme",
      }).select(CHAMPS_SEANCE).single();
      if (error) return erreurDb(error);
      await journaliser("live_programme", `${titre} · ${quand.debut}`);
      return NextResponse.json({ ok: true, seance: data });
    }

    const id = typeof body.id === "string" ? body.id : "";
    if (!id) return NextResponse.json({ error: "Séance introuvable." }, { status: 400 });
    const seance = await seanceParId(db, id);
    if (!seance) return NextResponse.json({ error: "Séance introuvable." }, { status: 404 });

    if (action === "lancer") {
      if (seance.statut === "en_direct") {
        return NextResponse.json({ ok: true, seance });
      }
      if (seance.statut !== "programme") {
        return NextResponse.json(
          { error: "Seule une séance programmée peut être lancée (reprogrammez-la d'abord)." },
          { status: 409 },
        );
      }
      const { data: deja } = await db.from("live_sessions").select("id")
        .eq("course_id", seance.course_id).eq("statut", "en_direct").limit(1);
      if (deja?.length) {
        return NextResponse.json(
          { error: "Un autre direct est déjà en cours dans cette salle : terminez-le d'abord." },
          { status: 409 },
        );
      }
      const { data, error } = await db.from("live_sessions")
        .update({ statut: "en_direct", started_at: new Date().toISOString(), ended_at: null })
        .eq("id", id).select(CHAMPS_SEANCE).single();
      if (error) return erreurDb(error);
      await journaliser("live_lance", seance.titre);
      return NextResponse.json({ ok: true, seance: data });
    }

    if (action === "terminer") {
      const { data, error } = await db.from("live_sessions")
        .update({ statut: "termine", ended_at: new Date().toISOString() })
        .eq("id", id).select(CHAMPS_SEANCE).single();
      if (error) return erreurDb(error);
      // Prévenir les participants connectés (signal serveur « end »).
      await db.from("live_signals").insert({
        session_id: id, from_id: "serveur", to_id: "*", type: "end", payload: {},
      }).then(() => undefined, () => undefined);
      await journaliser("live_termine", seance.titre);
      return NextResponse.json({ ok: true, seance: data });
    }

    if (action === "annuler") {
      if (seance.statut === "en_direct") {
        return NextResponse.json(
          { error: "Direct en cours : terminez-le au lieu de l'annuler." },
          { status: 409 },
        );
      }
      const { data, error } = await db.from("live_sessions")
        .update({ statut: "annule" }).eq("id", id)
        .select(CHAMPS_SEANCE).single();
      if (error) return erreurDb(error);
      await journaliser("live_annule", seance.titre);
      return NextResponse.json({ ok: true, seance: data });
    }

    if (action === "reprogrammer") {
      if (seance.statut === "en_direct") {
        return NextResponse.json(
          { error: "Direct en cours : terminez-le avant de reprogrammer." },
          { status: 409 },
        );
      }
      const quand = lireDebutDuree({
        debut: body.debut,
        duree_min: body.duree_min ?? body.duree ?? seance.duree_min,
      });
      if (!quand) {
        return NextResponse.json(
          { error: "Nouvelle date/heure et durée (5 à 480 min) valides requises." },
          { status: 400 },
        );
      }
      const titre = typeof body.titre === "string" && body.titre.trim()
        ? body.titre.trim().slice(0, 160) : seance.titre;
      const { data, error } = await db.from("live_sessions")
        .update({
          statut: "programme", debut: quand.debut, duree_min: quand.duree_min,
          titre, started_at: null, ended_at: null,
        })
        .eq("id", id).select(CHAMPS_SEANCE).single();
      if (error) return erreurDb(error);
      await journaliser("live_reprogramme", `${titre} · ${quand.debut}`);
      return NextResponse.json({ ok: true, seance: data });
    }

    return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
  } catch (e) {
    return erreurDb(e);
  }
}
