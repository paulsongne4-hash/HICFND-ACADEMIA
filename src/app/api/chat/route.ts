import { NextResponse } from "next/server";
import { estAdmin } from "@/lib/admin-guard";
import { sessionCookie } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";
import { supabaseSession } from "@/lib/supabase-ssr";

export const dynamic = "force-dynamic";

// Chat universel : ouvert à tout élève inscrit et connecté (compte,
// code d'accès ou propriétaire), sans condition de formation payée.
// Session requise ; un compte banni est refusé. Messages stockés dans
// la table `messages` (migration 0002). Si la table n'est pas encore
// appliquée en base, réponse honnête 501, aucun faux envoi.
type Membre = { id: string | null; nom: string };

async function estBanni(profileId: string): Promise<boolean> {
  try {
    const { data: p } = await supabaseAdmin()
      .from("profiles").select("statut").eq("id", profileId).maybeSingle();
    return p?.statut === "banni";
  } catch {
    return false;
  }
}

async function membre(): Promise<Membre | "banni" | null> {
  const admin = await estAdmin();
  if (admin) {
    const sb0 = await supabaseSession();
    const { data } = sb0 ? await sb0.auth.getUser() : { data: { user: null } };
    return { id: data.user?.id ?? null, nom: "Administration HICFND" };
  }
  const sb = await supabaseSession();
  if (sb) {
    const { data } = await sb.auth.getUser();
    if (data.user) {
      if (await estBanni(data.user.id)) return "banni";
      const nom =
        (data.user.user_metadata?.nom_complet as string) ||
        data.user.email ||
        "Membre";
      return { id: data.user.id, nom };
    }
  }
  const s = await sessionCookie();
  if (s?.kind === "admin") return { id: null, nom: "Administration HICFND" };
  if (s?.kind === "code") {
    try {
      const { data: p } = await supabaseAdmin()
        .from("profiles")
        .select("nom,statut")
        .eq("id", s.pid)
        .maybeSingle();
      if (p?.statut === "banni") return "banni";
      return { id: s.pid, nom: p?.nom || "Membre" };
    } catch {
      return { id: s.pid, nom: "Membre" };
    }
  }
  return null;
}

const MSG_BANNI =
  "Votre compte est suspendu : l'accès au chat universel vous est refusé. Contactez l'administration de l'académie.";

const salonValide = (v: unknown) =>
  typeof v === "string" && /^[a-z0-9-]{2,40}$/.test(v) ? v : "general";

export async function GET(req: Request) {
  const m = await membre();
  if (!m) return NextResponse.json({ error: "Connectez-vous pour accéder au chat universel." }, { status: 401 });
  if (m === "banni") return NextResponse.json({ error: MSG_BANNI, banni: true }, { status: 403 });
  const salon = salonValide(new URL(req.url).searchParams.get("salon"));
  try {
    const { data, error } = await supabaseAdmin()
      .from("messages")
      .select("id,auteur,texte,created_at")
      .eq("salon", salon)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw error;
    return NextResponse.json({ salon, messages: (data ?? []).reverse() });
  } catch {
    return NextResponse.json(
      { error: "Le chat est en cours d'activation côté base de données. Réessayez bientôt." },
      { status: 501 },
    );
  }
}

export async function POST(req: Request) {
  const m = await membre();
  if (!m) return NextResponse.json({ error: "Connectez-vous pour écrire dans le chat universel." }, { status: 401 });
  if (m === "banni") return NextResponse.json({ error: MSG_BANNI, banni: true }, { status: 403 });
  const body = await req.json().catch(() => null);
  const texte = typeof body?.texte === "string" ? body.texte.trim() : "";
  if (!texte || texte.length > 2000) {
    return NextResponse.json({ error: "Message vide ou trop long." }, { status: 400 });
  }
  const salon = salonValide(body?.salon);
  try {
    const { data, error } = await supabaseAdmin()
      .from("messages")
      .insert({ salon, profile_id: m.id, auteur: m.nom, texte })
      .select("id,auteur,texte,created_at")
      .single();
    if (error) throw error;
    return NextResponse.json({ ok: true, message: data });
  } catch {
    return NextResponse.json(
      { error: "Le chat est en cours d'activation côté base de données. Votre message n'a pas été envoyé." },
      { status: 501 },
    );
  }
}
