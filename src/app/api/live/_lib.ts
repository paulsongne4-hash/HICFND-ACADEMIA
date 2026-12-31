import { NextResponse } from "next/server";
import { estAdmin } from "@/lib/admin-guard";
import { sessionCookie } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";
import { supabaseSession, utilisateurBearer } from "@/lib/supabase-ssr";

// Socle commun /api/live + /api/live/signal (lot B).
// Même règle d'accès que la page salle : propriétaire = tout ;
// membre = inscription active à la formation ou VIP ; banni = rien.

export type Db = ReturnType<typeof supabaseAdmin>;

export function dbOu501(): Db | NextResponse {
  try {
    return supabaseAdmin();
  } catch {
    return NextResponse.json(
      { error: "Base de données non branchée côté serveur." },
      { status: 501 },
    );
  }
}

// Table live absente (migration 0003 non appliquée) : 501 honnête,
// jamais de fausse séance ni de faux direct.
export function tableLiveAbsente(error: unknown): boolean {
  const e = error as { code?: string; message?: string } | null;
  if (!e) return false;
  if (e.code === "42P01" || e.code === "PGRST205") return true;
  const m = (e.message ?? "").toLowerCase();
  return (
    (m.includes("live_sessions") || m.includes("live_signals")) &&
    (m.includes("does not exist") ||
      m.includes("schema cache") ||
      m.includes("not find") ||
      m.includes("relation"))
  );
}

export const reponseMigration = () =>
  NextResponse.json(
    {
      error:
        "Les séances live sont en cours d'activation : la migration 0003_live_sessions.sql doit être appliquée dans Supabase (SQL Editor).",
      migrationRequise: true,
    },
    { status: 501 },
  );

export async function identite(): Promise<{
  admin: boolean;
  profileId: string | null;
}> {
  const admin = await estAdmin();
  let profileId: string | null = null;
  const bearer = await utilisateurBearer();
  if (bearer) profileId = bearer.id;
  const sb = profileId ? null : await supabaseSession();
  if (sb) {
    const { data } = await sb.auth.getUser();
    if (data.user) profileId = data.user.id;
  }
  if (!profileId) {
    const s = await sessionCookie();
    if (s?.kind === "code") profileId = s.pid;
  }
  return { admin, profileId };
}

export async function autoriseSalle(
  db: Db,
  courseId: string | null,
  admin: boolean,
  profileId: string | null,
): Promise<boolean> {
  if (admin) return true;
  if (!profileId) return false;
  const { data: profil } = await db
    .from("profiles")
    .select("vip,statut")
    .eq("id", profileId)
    .maybeSingle();
  if (!profil || profil.statut === "banni") return false;
  // Séance pour toute l'académie (course_id NULL, migration 0004) :
  // tout élève inscrit connecté, banni refusé ci-dessus.
  if (!courseId) return true;
  if (profil.vip) return true;
  const { data: enr } = await db
    .from("enrollments")
    .select("course_id")
    .eq("profile_id", profileId)
    .eq("course_id", courseId)
    .eq("statut", "actif")
    .maybeSingle();
  return !!enr;
}

// Salles accessibles (pour le bandeau « en direct ») : null = toutes (admin/VIP).
export async function sallesAccessibles(
  db: Db,
  admin: boolean,
  profileId: string | null,
): Promise<string[] | null> {
  if (admin) return null;
  if (!profileId) return [];
  const { data: profil } = await db
    .from("profiles")
    .select("vip,statut")
    .eq("id", profileId)
    .maybeSingle();
  if (!profil || profil.statut === "banni") return [];
  if (profil.vip) return null;
  const { data: enr } = await db
    .from("enrollments")
    .select("course_id")
    .eq("profile_id", profileId)
    .eq("statut", "actif");
  return (enr ?? []).map((e) => e.course_id as string);
}

export const CHAMPS_SEANCE =
  "id,course_id,titre,debut,duree_min,statut,created_at,started_at,ended_at";
// Avec description (migration 0004) ; le code retombe sur CHAMPS_SEANCE
// si la colonne n'existe pas encore.
export const CHAMPS_SEANCE_DESC = CHAMPS_SEANCE + ",description";

export function descriptionAbsente(error: unknown): boolean {
  const e = error as { code?: string; message?: string } | null;
  if (!e) return false;
  if (e.code === "42703" || e.code === "PGRST204") return true;
  const m = (e.message ?? "").toLowerCase();
  return m.includes("description") &&
    (m.includes("does not exist") || m.includes("schema cache") || m.includes("column"));
}
