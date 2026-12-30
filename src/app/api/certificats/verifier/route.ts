import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-server";
export async function GET(req: Request) {
  const numero = new URL(req.url).searchParams.get("numero")?.trim();
  if (!numero) return NextResponse.json({ error: "numéro requis" }, { status: 400 });
  const db = supabaseAdmin();
  const { data } = await db.from("certificates").select("numero, statut, created_at").eq("numero", numero).maybeSingle();
  if (!data) return NextResponse.json({ valide: false, message: "Certificat introuvable" });
  return NextResponse.json({ valide: data.statut === "valide", certificat: data });
}
