import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-server";

// Accès par code généré par l'administration (inscription directe).
// Le code est comparé côté serveur uniquement (table access_codes, RLS sans
// politique client). Tant que Supabase n'est pas branché, réponse honnête :
// aucun accès n'est accordé, aucune réussite simulée.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const code = typeof body?.code === "string" ? body.code.trim() : "";
  const cible = typeof body?.cible === "string" ? body.cible.trim() : "";
  if (code.length < 4 || cible.length < 4) {
    return NextResponse.json(
      { error: "Entrez votre code d'accès et l'e-mail ou le téléphone donné à l'administration." },
      { status: 400 }
    );
  }
  let admin = null;
  try { admin = supabaseAdmin(); } catch { admin = null; }
  if (!admin) {
    return NextResponse.json(
      {
        error:
          "L'accès par code sera activé dès que la base de données de l'académie sera branchée. Votre code reste valable, réessayez après l'ouverture officielle.",
      },
      { status: 501 }
    );
  }
  // Branchement production : vérifier le hash du code + cible dans
  // access_codes (non révoqué, non lié à un autre compte), lier le profil,
  // ouvrir uniquement la sélection incluse, journaliser. Voir
  // docs/AUTH_SUPABASE_GOOGLE_SMTP.md.
  return NextResponse.json(
    { error: "Vérification du code en cours de branchement production." },
    { status: 501 }
  );
}
