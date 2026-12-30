import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { exigerAdmin, journaliser } from "@/lib/admin-guard";
import { genererCodeAcces, hacherCode } from "@/lib/auth-admin";
import { ouvrirSelection, type Selection } from "@/lib/inscriptions";

// Inscription directe par le propriétaire : crée le profil, ouvre uniquement
// la sélection incluse (déjà réglée) et génère le code d'accès affiché UNE
// seule fois. La personne se connecte ensuite avec le code seul.
// code_hash = sha256((ADMIN_CODE_PEPPER ou "") + ":" + CODE_EN_MAJUSCULES)
export async function POST(req: Request) {
  const db = await exigerAdmin();
  if (db instanceof NextResponse) return db;
  const body = await req.json().catch(() => null);
  const nom = typeof body?.nom === "string" ? body.nom.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const telephone = typeof body?.telephone === "string" ? body.telephone.trim() : "";
  const sel: Selection = {
    courses: Array.isArray(body?.courses) ? body.courses.filter(
      (c: unknown) => typeof c === "string") : [],
    pack: typeof body?.pack === "string" && body.pack ? body.pack : null,
    nom, email: email || undefined, telephone: telephone || undefined,
  };
  if (nom.length < 2) {
    return NextResponse.json({ error: "Entrez le nom complet de la personne." }, { status: 400 });
  }
  if (!sel.pack && !(sel.courses?.length)) {
    return NextResponse.json(
      { error: "Choisissez au moins une formation incluse ou un pack." }, { status: 400 });
  }
  const profileId = randomUUID();
  const { error: e1 } = await db.from("profiles").insert({
    id: profileId, nom, email: email || null, telephone: telephone || null,
  });
  if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });
  const code = genererCodeAcces();
  const { error: e2 } = await db.from("access_codes").insert({
    code_hash: hacherCode(code.toUpperCase()),
    cible: email || telephone || "code-seul",
    selection: sel, profile_id: profileId,
  });
  if (e2) return NextResponse.json({ error: e2.message }, { status: 500 });
  await ouvrirSelection(profileId, sel);
  await journaliser("inscription_directe", `${nom} · profil ${profileId}`);
  return NextResponse.json({
    ok: true, code,
    avertissement: "Code affiché une seule fois : envoyez-le à la personne, elle se connectera avec ce code seul.",
  });
}
