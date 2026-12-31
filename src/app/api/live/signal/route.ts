import { NextResponse } from "next/server";
import {
  autoriseSalle,
  dbOu501,
  identite,
  reponseMigration,
  tableLiveAbsente,
  type Db,
} from "../_lib";

export const dynamic = "force-dynamic";

// Signalisation WebRTC par polling serveur (aucun service tiers).
// POST {sessionId, from, to, type, payload} ; GET ?sessionId&to&depuis=
// Même contrôle d'accès que la salle + séance en_direct (sauf « leave »).
// Modération (mute/remove/end) : propriétaire uniquement, vérifié serveur.

const TYPES = new Set([
  "offer", "answer", "ice", "join", "leave", "presence",
  "hand", "chat", "mute", "remove", "end",
]);
const TYPES_ADMIN = new Set(["mute", "remove", "end"]);
const ID_OK = /^[A-Za-z0-9_-]{1,64}$/;
const PAYLOAD_MAX = 32_768; // SDP/ICE tiennent largement dedans

async function seanceAutorisee(
  db: Db,
  sessionId: string,
  admin: boolean,
  profileId: string | null,
) {
  const { data: seance, error } = await db
    .from("live_sessions")
    .select("id,course_id,statut,titre")
    .eq("id", sessionId)
    .maybeSingle();
  if (error) throw error;
  if (!seance) return { erreur: NextResponse.json({ error: "Séance introuvable." }, { status: 404 }) };
  if (!(await autoriseSalle(db, seance.course_id, admin, profileId))) {
    return {
      erreur: NextResponse.json(
        { error: "Cette salle est réservée aux membres inscrits à cette formation." },
        { status: 403 },
      ),
    };
  }
  return { seance };
}

function erreurDb(error: unknown) {
  if (tableLiveAbsente(error)) return reponseMigration();
  const m = (error as { message?: string })?.message ?? "Erreur serveur.";
  return NextResponse.json({ error: m }, { status: 500 });
}

export async function POST(req: Request) {
  const db = dbOu501();
  if (db instanceof NextResponse) return db;
  const { admin, profileId } = await identite();
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const sessionId = typeof body?.sessionId === "string" ? body.sessionId : "";
  const from = typeof body?.from === "string" ? body.from : "";
  const to = typeof body?.to === "string" ? body.to : "";
  const type = typeof body?.type === "string" ? body.type : "";
  if (!sessionId || !ID_OK.test(from) || !(ID_OK.test(to) || to === "*") || !TYPES.has(type)) {
    return NextResponse.json({ error: "Signal invalide." }, { status: 400 });
  }
  if (TYPES_ADMIN.has(type) && !admin) {
    return NextResponse.json({ error: "Modération réservée au propriétaire." }, { status: 403 });
  }
  let payload: unknown = body?.payload ?? {};
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return NextResponse.json({ error: "Signal invalide." }, { status: 400 });
  }
  if (JSON.stringify(payload).length > PAYLOAD_MAX) {
    return NextResponse.json({ error: "Signal trop volumineux." }, { status: 413 });
  }
  if (type === "chat") {
    const texte = (payload as { texte?: unknown }).texte;
    if (typeof texte !== "string" || !texte.trim() || texte.length > 500) {
      return NextResponse.json({ error: "Message vide ou trop long (500 max)." }, { status: 400 });
    }
    payload = { ...payload, texte: texte.trim() };
  }

  try {
    const r = await seanceAutorisee(db, sessionId, admin, profileId);
    if (r.erreur) return r.erreur;
    if (r.seance!.statut !== "en_direct" && type !== "leave") {
      return NextResponse.json(
        { error: "Ce direct n'est pas en cours.", statut: r.seance!.statut },
        { status: 409 },
      );
    }
    const { error } = await db.from("live_signals").insert({
      session_id: sessionId, from_id: from, to_id: to, type, payload,
    });
    if (error) return erreurDb(error);
    // Nettoyage opportuniste à chaque arrivée : signaux de + de 2 h.
    if (type === "join") {
      await db.from("live_signals").delete()
        .eq("session_id", sessionId)
        .lt("created_at", new Date(Date.now() - 2 * 3600_000).toISOString())
        .then(() => undefined, () => undefined);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return erreurDb(e);
  }
}

export async function GET(req: Request) {
  const db = dbOu501();
  if (db instanceof NextResponse) return db;
  const { admin, profileId } = await identite();
  const url = new URL(req.url);
  const sessionId = url.searchParams.get("sessionId") ?? "";
  const to = url.searchParams.get("to") ?? "";
  const depuisBrut = url.searchParams.get("depuis") ?? "";
  const depuis = depuisBrut && !Number.isNaN(Date.parse(depuisBrut))
    ? new Date(depuisBrut).toISOString()
    : new Date(Date.now() - 60_000).toISOString();
  if (!sessionId || !ID_OK.test(to)) {
    return NextResponse.json({ error: "Paramètres invalides." }, { status: 400 });
  }
  try {
    const r = await seanceAutorisee(db, sessionId, admin, profileId);
    if (r.erreur) return r.erreur;
    // >= depuis : le client déduplique par id, aucun signal perdu
    // si deux lignes partagent la même milliseconde.
    const { data, error } = await db
      .from("live_signals")
      .select("id,from_id,to_id,type,payload,created_at")
      .eq("session_id", sessionId)
      .in("to_id", [to, "*"])
      .neq("from_id", to)
      .gte("created_at", depuis)
      .order("created_at")
      .limit(200);
    if (error) return erreurDb(error);
    return NextResponse.json({
      statut: r.seance!.statut,
      signaux: data ?? [],
      maintenant: new Date().toISOString(),
    });
  } catch (e) {
    return erreurDb(e);
  }
}
