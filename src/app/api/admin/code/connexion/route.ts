import { NextResponse } from "next/server";
import { verifierCode } from "@/lib/auth-admin";
import { cookieSession, creerJeton } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";
import { origineApp } from "@/lib/supabase-ssr";

// Entrée discrète « Code administrateur » : vérification serveur du hash,
// blocage après 5 échecs (15 min), session admin 2 h en cookie httpOnly.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const code = typeof body?.code === "string" ? body.code.trim() : "";
  if (code.length < 4) {
    return NextResponse.json({ error: "Entrez le code administrateur." }, { status: 400 });
  }
  let db;
  try { db = supabaseAdmin(); } catch {
    return NextResponse.json({ error: "Base de données non branchée côté serveur." }, { status: 501 });
  }
  const { data: ligne } = await db.from("admin_code")
    .select("hash,tentatives,bloque_jusqua").eq("id", 1).maybeSingle();
  if (!ligne) {
    return NextResponse.json(
      { error: "Aucun code administrateur n'a encore été généré. Connectez-vous avec le compte du propriétaire pour en créer un." },
      { status: 403 });
  }
  if (ligne.bloque_jusqua && new Date(ligne.bloque_jusqua) > new Date()) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez dans 15 minutes." }, { status: 429 });
  }
  if (!verifierCode(code, ligne.hash)) {
    const tentatives = (ligne.tentatives ?? 0) + 1;
    await db.from("admin_code").update({
      tentatives,
      bloque_jusqua: tentatives >= 5
        ? new Date(Date.now() + 15 * 60_000).toISOString() : null,
    }).eq("id", 1);
    await db.from("audit_logs").insert({
      action: "code_admin_refuse", detail: `tentative ${tentatives}`,
    }).then(() => undefined, () => undefined);
    return NextResponse.json({ error: "Code incorrect." }, { status: 403 });
  }
  await db.from("admin_code")
    .update({ tentatives: 0, bloque_jusqua: null }).eq("id", 1);
  await db.from("audit_logs").insert({
    action: "connexion_code_admin", detail: "session 2 h",
  }).then(() => undefined, () => undefined);
  const jeton = creerJeton("admin", "proprietaire", 2);
  const res = NextResponse.json({
    ok: true, redirect: "/gestion",
    ...(origineApp(req) ? { jeton } : {}),
  });
  res.cookies.set(cookieSession(jeton, 2));
  return res;
}
