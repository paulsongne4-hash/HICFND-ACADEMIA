import { NextResponse } from "next/server";
import { exigerAdmin, journaliser } from "@/lib/admin-guard";

// Propriétaire uniquement : liste des certificats émis + révocation.
export async function GET() {
  const db = await exigerAdmin();
  if (db instanceof NextResponse) return db;
  const { data: certs } = await db.from("certificates")
    .select("id,numero,profile_id,course_id,statut,created_at")
    .order("created_at", { ascending: false }).limit(500);
  const profils = new Map<string, string>();
  const cours = new Map<string, string>();
  const pids = [...new Set((certs ?? []).map((c) => c.profile_id).filter(Boolean))];
  const cids = [...new Set((certs ?? []).map((c) => c.course_id).filter(Boolean))];
  if (pids.length) {
    const { data } = await db.from("profiles").select("id,nom,email").in("id", pids);
    (data ?? []).forEach((p) => profils.set(p.id, `${p.nom}${p.email ? " · " + p.email : ""}`));
  }
  if (cids.length) {
    const { data } = await db.from("courses").select("id,titre").in("id", cids);
    (data ?? []).forEach((c) => cours.set(c.id, c.titre));
  }
  return NextResponse.json({
    certificats: (certs ?? []).map((c) => ({
      ...c,
      membre: c.profile_id ? profils.get(c.profile_id) ?? "—" : "—",
      formation: c.course_id ? cours.get(c.course_id) ?? "—" : "—",
    })),
  });
}
export async function POST(req: Request) {
  const db = await exigerAdmin();
  if (db instanceof NextResponse) return db;
  const body = await req.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  const statut = body?.action === "revoquer" ? "revoque"
    : body?.action === "retablir" ? "valide" : null;
  if (!id || !statut) return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
  const { error } = await db.from("certificates").update({ statut }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await journaliser(`certificat_${body.action}`, `certificat ${id}`);
  return NextResponse.json({ ok: true });
}
