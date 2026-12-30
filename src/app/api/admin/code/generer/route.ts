import { NextResponse } from "next/server";
import { estProprietaire, genererCodeAdmin, hacherCode } from "@/lib/auth-admin";
import { supabaseAdmin } from "@/lib/supabase-server";
// Propriétaire vérifié uniquement. Le code s'affiche une seule fois,
// seul son hash est stocké ; régénérer invalide l'ancien.
export async function POST(req: Request) {
  const email = req.headers.get("x-admin-email");
  if (!estProprietaire(email)) return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  const code = genererCodeAdmin();
  const db = supabaseAdmin();
  await db.from("admin_code").upsert({ id: 1, hash: hacherCode(code), tentatives: 0 });
  return NextResponse.json({ code, avertissement: "Copiez-le maintenant : il ne sera plus jamais affiché." });
}
