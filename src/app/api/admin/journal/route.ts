import { NextResponse } from "next/server";
import { exigerAdmin } from "@/lib/admin-guard";

// Propriétaire uniquement : journal d'audit de l'académie.
export async function GET() {
  const db = await exigerAdmin();
  if (db instanceof NextResponse) return db;
  const { data } = await db.from("audit_logs")
    .select("id,action,detail,created_at")
    .order("created_at", { ascending: false }).limit(200);
  return NextResponse.json({ journal: data ?? [] });
}
