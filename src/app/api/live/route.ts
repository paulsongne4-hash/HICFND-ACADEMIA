import { NextResponse } from "next/server";
import { journaliser } from "@/lib/admin-guard";
import {
  CHAMPS_SEANCE,
  CHAMPS_SEANCE_DESC,
  autoriseSalle,
  descriptionAbsente,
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

type ResultatSeances = {
  data: Record<string, unknown>[] | null;
  error: unknown;
};

// Lecture tolérante : description (migration 0004) si présente,
// sinon champs de base + description null. Aucune fausse donnée.
async function lireSeances(
  construire: (champs: string) => PromiseLike<ResultatSeances>,
): Promise<ResultatSeances> {
  const etendu = await construire(CHAMPS_SEANCE_DESC);
  if (!etendu.error) return etendu;
  if (!descriptionAbsente(etendu.error)) return etendu;
  const base = await construire(CHAMPS_SEANCE);
  if (base.error) return base;
  return {
    data: (base.data ?? []).map((x) => ({ ...x, description: null })),
    error: null,
  };
}

const MSG_MIGRATION_0004 =
  "La migration 0004_chat_live_academie.sql doit être appliquée dans Supabase (SQL Editor) pour activer cette fonction.";


export async function GET(req: Request) {
  const db = dbOu501();
  if (db instanceof NextResponse) return db;
  const { admin, profileId } = await identite();
  const url = new URL(req.url);

  // Bandeau global : séances en direct + prochaines des salles accessibles.
  if (url.searchParams.get("toutes") === "1") {
    try {
      if (!admin && !profileId) return NextResponse.json({ admin, seances: [] });
      if (!admin && profileId) {
        const { data: profil } = await db.from("profiles")
          .select("statut").eq("id", profileId).maybeSingle();
        if (!profil || profil.statut === "banni") {
          return NextResponse.json({ admin, seances: [] });
        }
      }
      const accessibles = await sallesAccessibles(db, admin, profileId);
      // Séances de ses salles + séances pour toute l'académie
      // (course_id NULL) visibles par tout élève inscrit connecté.
      const { data, error } = await lireSeances((champs) => {
        let q = db
          .from("live_sessions")
          .select(champs)
          .in("statut", ["en_direct", "programme"])
          .gte("debut", new Date(Date.now() - 12 * 3600_000).toISOString())
          .order("debut")
          .limit(50);
        if (accessibles !== null) {
          q = accessibles.length
            ? q.or(`course_id.is.null,course_id.in.(${accessibles.join(",")})`)
            : q.is("course_id", null);
        }
        return q as PromiseLike<ResultatSeances>;
      });
      if (error) return erreurDb(error);
      const seances = data ?? [];
      const idsCours = [...new Set(
        seances.map((x) => x.course_id).filter(Boolean),
      )] as string[];
      const { data: cours } = idsCours.length
        ? await db.from("courses").select("id,slug,titre").in("id", idsCours)
        : { data: [] };
      const parId = new Map((cours ?? []).map((c) => [c.id, c]));
      return NextResponse.json({
        admin,
        seances: seances.map((x) => ({
          ...x,
          slug: x.course_id ? parId.get(x.course_id as string)?.slug ?? null : null,
          formation: x.course_id
            ? parId.get(x.course_id as string)?.titre ?? null
            : "Toute l'académie",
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
    const { data, error } = await lireSeances((champs) =>
      db.from("live_sessions").select(champs)
        .or(`course_id.eq.${course.id},course_id.is.null`)
        .order("debut", { ascending: false })
        .limit(50) as PromiseLike<ResultatSeances>);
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
  const { data, error } = await lireSeances((champs) =>
    db.from("live_sessions").select(champs).eq("id", id)
      .limit(1) as PromiseLike<ResultatSeances>);
  if (error) throw error;
  return (data?.[0] ?? null) as
    | (Record<string, unknown> & {
        id: string; course_id: string | null; titre: string;
        statut: string; duree_min: number;
      })
    | null;
}

function lireDescription(body: Record<string, unknown>): string | null {
  return typeof body.description === "string"
    ? body.description.trim().slice(0, 2000) || null
    : null;
}

// Écriture tolérante : si la colonne description (0004) manque,
// réessaie sans elle et signale honnêtement la perte.
async function ecrireSeance(
  construire: (avecDescription: boolean) => PromiseLike<{
    data: Record<string, unknown> | null; error: unknown;
  }>,
  description: string | null,
) {
  const etendu = await construire(true);
  if (!etendu.error) return { ...etendu, avertissement: undefined as string | undefined };
  if (!descriptionAbsente(etendu.error)) return { ...etendu, avertissement: undefined };
  const base = await construire(false);
  return {
    ...base,
    avertissement: description
      ? `Séance enregistrée sans sa description : ${MSG_MIGRATION_0004}`
      : undefined,
  };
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
      const academie = body.academie === true;
      let courseId: string | null = typeof body.course_id === "string" ? body.course_id : "";
      if (!academie && !courseId && typeof body.slug === "string") {
        const { data: c } = await db.from("courses").select("id")
          .eq("slug", body.slug.trim()).maybeSingle();
        courseId = c?.id ?? "";
      }
      if (academie) courseId = null;
      if (!academie && !courseId) {
        return NextResponse.json({ error: "Formation introuvable." }, { status: 404 });
      }
      const description = lireDescription(body);
      const { data, error, avertissement } = await ecrireSeance(
        (avec) => db.from("live_sessions").insert({
          course_id: courseId, titre, debut: quand.debut,
          duree_min: quand.duree_min, statut: "programme",
          ...(avec ? { description } : {}),
        }).select(avec ? CHAMPS_SEANCE_DESC : CHAMPS_SEANCE).single() as PromiseLike<{
          data: Record<string, unknown> | null; error: unknown;
        }>,
        description,
      );
      if (error) {
        const code = (error as { code?: string }).code;
        if (academie && (code === "23502" || descriptionAbsente(error))) {
          return NextResponse.json(
            { error: `Séance pour toute l'académie impossible pour le moment : ${MSG_MIGRATION_0004}`, migrationRequise: true },
            { status: 501 },
          );
        }
        return erreurDb(error);
      }
      await journaliser("live_programme", `${titre} · ${quand.debut}`);
      return NextResponse.json({ ok: true, seance: data, avertissement });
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
      const dejaQ = db.from("live_sessions").select("id")
        .eq("statut", "en_direct").limit(1);
      const { data: deja } = seance.course_id
        ? await dejaQ.eq("course_id", seance.course_id)
        : await dejaQ.is("course_id", null);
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
      const description = lireDescription(body);
      const { data, error, avertissement } = await ecrireSeance(
        (avec) => db.from("live_sessions")
          .update({
            statut: "programme", debut: quand.debut, duree_min: quand.duree_min,
            titre, started_at: null, ended_at: null,
            ...(avec && typeof body.description === "string" ? { description } : {}),
          })
          .eq("id", id)
          .select(avec ? CHAMPS_SEANCE_DESC : CHAMPS_SEANCE)
          .single() as PromiseLike<{
            data: Record<string, unknown> | null; error: unknown;
          }>,
        description,
      );
      if (error) return erreurDb(error);
      await journaliser("live_reprogramme", `${titre} · ${quand.debut}`);
      return NextResponse.json({ ok: true, seance: data, avertissement });
    }

    return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
  } catch (e) {
    return erreurDb(e);
  }
}
