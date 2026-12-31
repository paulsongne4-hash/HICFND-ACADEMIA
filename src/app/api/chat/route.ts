import { NextResponse } from "next/server";
import { estAdmin } from "@/lib/admin-guard";
import { FORMATIONS } from "@/lib/config";
import { sessionCookie } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";
import { supabaseSession, utilisateurBearer } from "@/lib/supabase-ssr";

export const dynamic = "force-dynamic";

// Chat universel (lot C) : ouvert à tout élève inscrit et connecté,
// sans condition de formation payée ; compte banni refusé.
// Canaux exacts de l'artefact approuvé + un canal par formation
// (nom propre affiché côté client) + discussion directe de chaque
// salle (`salle-<slug>`, réservée aux inscrits de la formation/VIP).
// Réponses, épinglage (admin) et signalements reposent sur la
// migration 0004 : si elle n'est pas appliquée, fallback honnête
// (lecture/envoi de base, avertissement explicite), aucun faux succès.

const CANAUX_GENERAUX = ["annonces", "general", "entraide", "opportunites"];
const SLUGS_FORMATIONS = FORMATIONS.map((f) => f.slug as string);

function salonValide(v: unknown): string | null {
  if (typeof v !== "string") return null;
  if (CANAUX_GENERAUX.includes(v)) return v;
  if (SLUGS_FORMATIONS.includes(v)) return v; // canal de formation (slug interne, nom propre affiché)
  if (v.startsWith("salle-") && SLUGS_FORMATIONS.includes(v.slice(6))) return v;
  return null;
}

type Membre = { id: string | null; nom: string; admin: boolean };

async function profil(id: string) {
  try {
    const { data } = await supabaseAdmin()
      .from("profiles").select("nom,statut,vip,certifie").eq("id", id).maybeSingle();
    return data;
  } catch {
    return null;
  }
}

async function membre(): Promise<Membre | "banni" | null> {
  const admin = await estAdmin();
  const bearer = await utilisateurBearer();
  const sb = bearer ? null : await supabaseSession();
  if (bearer || sb) {
    const data = bearer ? { user: bearer } : (await sb!.auth.getUser()).data;
    if (data.user) {
      const p = await profil(data.user.id);
      if (p?.statut === "banni" && !admin) return "banni";
      const nom = admin
        ? "Administration HICFND"
        : p?.nom ||
          (data.user.user_metadata?.nom_complet as string) ||
          data.user.email ||
          "Membre";
      return { id: data.user.id, nom, admin };
    }
  }
  const s = await sessionCookie();
  if (s?.kind === "admin") return { id: null, nom: "Administration HICFND", admin: true };
  if (s?.kind === "code") {
    const p = await profil(s.pid);
    if (p?.statut === "banni") return "banni";
    return { id: s.pid, nom: p?.nom || "Membre", admin: false };
  }
  if (admin) return { id: null, nom: "Administration HICFND", admin: true };
  return null;
}

const MSG_BANNI =
  "Votre compte est suspendu : l'accès au chat universel vous est refusé. Contactez l'administration de l'académie.";
const MSG_MIGRATION =
  "Cette fonction du chat est en cours d'activation : la migration 0004_chat_live_academie.sql doit être appliquée dans Supabase (SQL Editor).";

// Discussion directe d'une salle : inscrit actif de la formation, VIP ou admin.
async function autoriseSalon(m: Membre, salon: string): Promise<boolean> {
  if (!salon.startsWith("salle-") || m.admin) return true;
  if (!m.id) return false;
  const slug = salon.slice(6);
  try {
    const db = supabaseAdmin();
    const p = await profil(m.id);
    if (!p || p.statut === "banni") return false;
    if (p.vip) return true;
    const { data: course } = await db.from("courses").select("id")
      .eq("slug", slug).maybeSingle();
    if (!course) return false;
    const { data: enr } = await db.from("enrollments").select("course_id")
      .eq("profile_id", m.id).eq("course_id", course.id)
      .eq("statut", "actif").maybeSingle();
    return !!enr;
  } catch {
    return false;
  }
}

const colonneAbsente = (e: unknown) => {
  const err = e as { code?: string; message?: string } | null;
  if (!err) return false;
  if (err.code === "42703" || err.code === "PGRST204" || err.code === "42P01" || err.code === "PGRST205") return true;
  const msg = (err.message ?? "").toLowerCase();
  return msg.includes("reply_to") || msg.includes("pinned") ||
    msg.includes("message_reports") || msg.includes("schema cache");
};

type LigneMessage = {
  id: string; profile_id: string | null; auteur: string; texte: string;
  created_at: string; reply_to?: string | null; pinned?: boolean;
};

async function enrichir(lignes: LigneMessage[], moi: Membre) {
  const ids = [...new Set(lignes.map((l) => l.profile_id).filter(Boolean))] as string[];
  const profils = new Map<string, { vip?: boolean; certifie?: boolean }>();
  if (ids.length) {
    try {
      const { data } = await supabaseAdmin().from("profiles")
        .select("id,vip,certifie").in("id", ids);
      for (const p of data ?? []) profils.set(p.id, p);
    } catch { /* badges simplement absents */ }
  }
  const parId = new Map(lignes.map((l) => [l.id, l]));
  return lignes.map((l) => {
    const p = l.profile_id ? profils.get(l.profile_id) : undefined;
    const parent = l.reply_to ? parId.get(l.reply_to) : undefined;
    return {
      id: l.id,
      auteur: l.auteur,
      texte: l.texte,
      created_at: l.created_at,
      pinned: !!l.pinned,
      reply_to: l.reply_to ?? null,
      reply_auteur: parent?.auteur ?? null,
      reply_texte: parent ? parent.texte.slice(0, 140) : null,
      moi: !!moi.id && l.profile_id === moi.id,
      badges: {
        admin: l.auteur === "Administration HICFND",
        vip: !!p?.vip,
        certifie: !!p?.certifie,
      },
    };
  });
}

export async function GET(req: Request) {
  const m = await membre();
  if (!m) return NextResponse.json({ error: "Connectez-vous pour accéder au chat universel." }, { status: 401 });
  if (m === "banni") return NextResponse.json({ error: MSG_BANNI, banni: true }, { status: 403 });
  const salon = salonValide(new URL(req.url).searchParams.get("salon")) ?? "general";
  if (!(await autoriseSalon(m, salon))) {
    return NextResponse.json(
      { error: "Cette discussion est réservée aux élèves inscrits à cette formation." },
      { status: 403 },
    );
  }
  const db = supabaseAdmin();
  let migrationAppliquee = true;
  let lignes: LigneMessage[] | null = null;
  const etendu = await db.from("messages")
    .select("id,profile_id,auteur,texte,created_at,reply_to,pinned")
    .eq("salon", salon).order("created_at", { ascending: false }).limit(100);
  if (!etendu.error) {
    lignes = (etendu.data ?? []) as LigneMessage[];
  } else if (colonneAbsente(etendu.error)) {
    migrationAppliquee = false;
    const base = await db.from("messages")
      .select("id,profile_id,auteur,texte,created_at")
      .eq("salon", salon).order("created_at", { ascending: false }).limit(100);
    if (!base.error) lignes = (base.data ?? []) as LigneMessage[];
  }
  if (!lignes) {
    return NextResponse.json(
      { error: "Le chat est en cours d'activation côté base de données. Réessayez bientôt." },
      { status: 501 },
    );
  }
  return NextResponse.json({
    salon,
    admin: m.admin,
    migrationAppliquee,
    messages: await enrichir(lignes.reverse(), m),
  });
}

export async function POST(req: Request) {
  const m = await membre();
  if (!m) return NextResponse.json({ error: "Connectez-vous pour écrire dans le chat universel." }, { status: 401 });
  if (m === "banni") return NextResponse.json({ error: MSG_BANNI, banni: true }, { status: 403 });
  const body = await req.json().catch(() => null);
  const action = typeof body?.action === "string" ? body.action : "envoyer";
  const db = supabaseAdmin();

  if (action === "epingler" || action === "signaler" || action === "supprimer") {
    const id = typeof body?.id === "string" ? body.id : "";
    if (!id) return NextResponse.json({ error: "Message introuvable." }, { status: 400 });
    const { data: cible } = await db.from("messages")
      .select("id,salon,profile_id").eq("id", id).maybeSingle();
    if (!cible) return NextResponse.json({ error: "Message introuvable." }, { status: 404 });
    if (!(await autoriseSalon(m, cible.salon))) {
      return NextResponse.json({ error: "Accès refusé à cette discussion." }, { status: 403 });
    }
    if (action === "epingler") {
      if (!m.admin) {
        return NextResponse.json({ error: "Épinglage réservé à l'administration." }, { status: 403 });
      }
      const { error } = await db.from("messages")
        .update({ pinned: !!body?.epingle }).eq("id", id);
      if (error) {
        return colonneAbsente(error)
          ? NextResponse.json({ error: MSG_MIGRATION, migrationRequise: true }, { status: 501 })
          : NextResponse.json({ error: "Épinglage refusé par le serveur." }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }
    if (action === "supprimer") {
      if (!m.admin && cible.profile_id !== m.id) {
        return NextResponse.json({ error: "Suppression réservée à l'auteur ou à l'administration." }, { status: 403 });
      }
      const { error } = await db.from("messages").delete().eq("id", id);
      if (error) return NextResponse.json({ error: "Suppression refusée par le serveur." }, { status: 500 });
      return NextResponse.json({ ok: true });
    }
    // signaler
    const motif = typeof body?.motif === "string" ? body.motif.trim().slice(0, 500) : null;
    const { error } = await db.from("message_reports")
      .insert({ message_id: id, reporter_id: m.id, motif: motif || null });
    if (error) {
      if ((error as { code?: string }).code === "23505") {
        return NextResponse.json({ ok: true, dejaSignale: true });
      }
      return colonneAbsente(error)
        ? NextResponse.json({ error: MSG_MIGRATION, migrationRequise: true }, { status: 501 })
        : NextResponse.json({ error: "Signalement refusé par le serveur." }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  const texte = typeof body?.texte === "string" ? body.texte.trim() : "";
  if (!texte || texte.length > 2000) {
    return NextResponse.json({ error: "Message vide ou trop long." }, { status: 400 });
  }
  const salon = salonValide(body?.salon);
  if (!salon) return NextResponse.json({ error: "Canal inconnu." }, { status: 400 });
  if (!(await autoriseSalon(m, salon))) {
    return NextResponse.json(
      { error: "Cette discussion est réservée aux élèves inscrits à cette formation." },
      { status: 403 },
    );
  }
  if (salon === "annonces" && !m.admin) {
    return NextResponse.json(
      { error: "Ce canal est réservé aux annonces officielles de l'équipe de l'académie." },
      { status: 403 },
    );
  }
  let replyTo: string | null = null;
  if (typeof body?.reply_to === "string" && body.reply_to) {
    const { data: parent } = await db.from("messages")
      .select("id,salon").eq("id", body.reply_to).maybeSingle();
    if (!parent || parent.salon !== salon) {
      return NextResponse.json({ error: "Message d'origine introuvable dans ce canal." }, { status: 400 });
    }
    replyTo = parent.id;
  }
  const ligne: Record<string, unknown> = { salon, profile_id: m.id, auteur: m.nom, texte };
  const etendu = await db.from("messages")
    .insert((replyTo ? { ...ligne, reply_to: replyTo } : ligne) as never)
    .select("id,auteur,texte,created_at").single();
  if (!etendu.error) return NextResponse.json({ ok: true, message: etendu.data });
  if (replyTo && colonneAbsente(etendu.error)) {
    const base = await db.from("messages").insert(ligne as never)
      .select("id,auteur,texte,created_at").single();
    if (!base.error) {
      return NextResponse.json({
        ok: true,
        message: base.data,
        avertissement:
          "Message publié, mais sans le lien de réponse : la migration 0004_chat_live_academie.sql n'est pas encore appliquée dans Supabase.",
      });
    }
  }
  return NextResponse.json(
    { error: "Le chat est en cours d'activation côté base de données. Votre message n'a pas été envoyé." },
    { status: 501 },
  );
}
