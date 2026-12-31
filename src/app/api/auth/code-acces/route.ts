import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { hacherCode } from "@/lib/auth-admin";
import { ouvrirSelection, type Selection } from "@/lib/inscriptions";
import { cookieSession, creerJeton } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";
import { origineApp } from "@/lib/supabase-ssr";

// Accès par code d'accès SEUL (personne déjà inscrite par l'administration).
// Format exact, identique génération et vérification :
//   code_hash = sha256( (ADMIN_CODE_PEPPER ou "") + ":" + CODE_EN_MAJUSCULES )
// Le code est cherché en base (access_codes) ; s'il existe et n'est pas
// révoqué, le profil est créé/relié, seule la sélection incluse est ouverte
// et une session membre (cookie httpOnly signé) est posée. Code faux : aucun
// accès, message propre.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const code = typeof body?.code === "string"
    ? body.code.trim().toUpperCase() : "";
  if (code.length < 4) {
    return NextResponse.json(
      { error: "Entrez le code d'accès reçu de l'administration." },
      { status: 400 });
  }
  let db;
  try { db = supabaseAdmin(); } catch {
    return NextResponse.json(
      { error: "L'accès par code sera activé dès que la base de données de l'académie sera branchée. Votre code reste valable." },
      { status: 501 });
  }
  const { data: ligne } = await db.from("access_codes")
    .select("id,selection,profile_id,revoque")
    .eq("code_hash", hacherCode(code)).maybeSingle();
  if (!ligne || ligne.revoque) {
    return NextResponse.json(
      { error: "Code d'accès invalide ou révoqué. Vérifiez le code reçu de l'administration." },
      { status: 403 });
  }
  const sel = (ligne.selection ?? {}) as Selection;
  let profileId: string = ligne.profile_id;
  if (!profileId) {
    profileId = randomUUID();
    const { error } = await db.from("profiles").insert({
      id: profileId,
      nom: sel.nom?.trim() || "Membre HICFND ACADEMIA",
      email: sel.email?.trim() || null,
      telephone: sel.telephone?.trim() || null,
    });
    if (error) {
      return NextResponse.json(
        { error: "Ouverture de votre espace impossible pour le moment. Réessayez." },
        { status: 500 });
    }
    await db.from("access_codes")
      .update({ profile_id: profileId }).eq("id", ligne.id);
  }
  const { data: profil } = await db.from("profiles")
    .select("statut").eq("id", profileId).maybeSingle();
  if (profil?.statut === "banni") {
    return NextResponse.json(
      { error: "Ce compte est suspendu. Contactez l'administration." },
      { status: 403 });
  }
  await ouvrirSelection(profileId, sel);
  await db.from("audit_logs").insert({
    action: "connexion_code_acces", detail: `profil ${profileId}`,
  }).then(() => undefined, () => undefined);
  const jeton = creerJeton("code", profileId, 24 * 30);
  const res = NextResponse.json({
    ok: true, redirect: "/mon-espace",
    // App embarquee uniquement : le jeton voyage ensuite en en-tete.
    ...(origineApp(req) ? { jeton } : {}),
  });
  res.cookies.set(cookieSession(jeton, 24 * 30));
  return res;
}
