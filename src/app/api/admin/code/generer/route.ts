import { NextResponse } from "next/server";
import { exigerAdmin, journaliser } from "@/lib/admin-guard";
import { genererCodeAdmin, hacherCode } from "@/lib/auth-admin";

// Propriétaire vérifié uniquement (session du compte ou session admin).
// Le code s'affiche une seule fois, seul son hash est stocké ;
// régénérer invalide l'ancien et n'affecte rien d'autre.
export async function POST() {
  const db = await exigerAdmin();
  if (db instanceof NextResponse) return db;
  const code = genererCodeAdmin();
  const { error } = await db.from("admin_code").upsert({
    id: 1, hash: hacherCode(code), tentatives: 0, bloque_jusqua: null,
    updated_at: new Date().toISOString(),
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await journaliser("code_admin_regenere", "ancien code invalidé");
  return NextResponse.json({
    code,
    avertissement: "Copiez-le maintenant : il ne sera plus jamais affiché.",
  });
}
