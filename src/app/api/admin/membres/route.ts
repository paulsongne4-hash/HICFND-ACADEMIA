import { NextResponse } from "next/server";
import { exigerAdmin, journaliser } from "@/lib/admin-guard";

// Propriétaire uniquement : liste des inscrits, certifier/décertifier,
// bannir/débannir. Toute autre personne : 403.
export async function GET() {
  const db = await exigerAdmin();
  if (db instanceof NextResponse) return db;
  const { data: membres } = await db.from("profiles")
    .select("id,nom,email,telephone,pays,ville,statut,certifie,vip,created_at")
    .order("created_at", { ascending: false }).limit(500);
  const { data: enr } = await db.from("enrollments").select("profile_id");
  const compte = new Map<string, number>();
  (enr ?? []).forEach((r) => compte.set(r.profile_id, (compte.get(r.profile_id) ?? 0) + 1));
  return NextResponse.json({
    membres: (membres ?? []).map((m) => ({ ...m, formations: compte.get(m.id) ?? 0 })),
  });
}
export async function POST(req: Request) {
  const db = await exigerAdmin();
  if (db instanceof NextResponse) return db;
  const body = await req.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  const action = body?.action;
  const maj: Record<string, unknown> =
    action === "certifier" ? { certifie: true } :
    action === "decertifier" ? { certifie: false } :
    action === "bannir" ? { statut: "banni" } :
    action === "debannir" ? { statut: "actif" } : {};
  if (!id || !Object.keys(maj).length) {
    return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
  }
  const { error } = await db.from("profiles").update(maj).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await journaliser(`membre_${action}`, `profil ${id}`);
  return NextResponse.json({ ok: true });
}
