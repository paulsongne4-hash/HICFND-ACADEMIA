import { randomBytes, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { PACKS } from "./config";
import { formationsPubliees } from "./formations-server";
import { ouvrirSelection, type Selection } from "./inscriptions";
import { supabaseAdmin } from "./supabase-server";

// Paiement INVITÉ HICFND ACADEMIA : tout le monde peut payer, sans session
// préalable et sans reconnexion membre imposée. Le formulaire acheteur crée
// le compte (ou relie l'e-mail existant sans doublon), la commande naît
// "pending", et les salles ne s'ouvrent qu'après confirmation SasPay
// vérifiée côté serveur (webhook signé ou lecture de statut serveur).
// Le retour navigateur (return_url) n'est JAMAIS une preuve de paiement.

export type Acheteur = {
  nom: string; email: string; telephone: string;
  pays: string; ville: string; password?: string;
};

export async function validerSelection(coursesBrut: unknown, packBrut: unknown) {
  const packSlug = typeof packBrut === "string" && packBrut ? packBrut : null;
  if (packSlug) {
    const pack = PACKS.find((p) => p.slug === packSlug);
    if (!pack) return null;
    return {
      courses: [] as string[], pack: pack.slug, total: pack.prix,
      description: `HICFND ACADEMIA — ${pack.nom}`,
    };
  }
  const slugs = Array.isArray(coursesBrut)
    ? [...new Set(coursesBrut.filter((c): c is string => typeof c === "string"))]
    : [];
  const catalogue = await formationsPubliees();
  const choisies = catalogue.filter((f) => slugs.includes(f.slug));
  if (!choisies.length || choisies.length !== slugs.length) return null;
  return {
    courses: choisies.map((f) => f.slug), pack: null as string | null,
    total: choisies.reduce((s, f) => s + f.prixPromo, 0),
    description: `HICFND ACADEMIA — ${choisies.map((f) => f.titre).join(", ")}`,
  };
}

export function validerAcheteur(body: Record<string, unknown>): Acheteur | string {
  const nom = typeof body.nom === "string" ? body.nom.trim() : "";
  const email = typeof body.email === "string"
    ? body.email.trim().toLowerCase() : "";
  const telephone = typeof body.telephone === "string" ? body.telephone.trim() : "";
  const pays = typeof body.pays === "string" ? body.pays.trim() : "";
  const ville = typeof body.ville === "string" ? body.ville.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (nom.length < 2) return "Entrez votre nom complet.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Entrez une adresse e-mail valide.";
  if (telephone.replace(/\D/g, "").length < 8) return "Entrez votre numéro WhatsApp.";
  if (!pays) return "Entrez votre pays.";
  if (!ville) return "Entrez votre ville.";
  if (password && password.length < 8) {
    return "Mot de passe : 8 caractères minimum, ou laissez le champ vide pour créer le compte automatiquement.";
  }
  return { nom, email, telephone, pays, ville, password: password || undefined };
}

type Db = ReturnType<typeof supabaseAdmin>;

async function authUserParEmail(db: Db, email: string) {
  for (let page = 1; page <= 5; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error || !data?.users?.length) return null;
    const trouve = data.users.find(
      (u) => (u.email ?? "").toLowerCase() === email);
    if (trouve) return trouve;
    if (data.users.length < 1000) return null;
  }
  return null;
}

// Crée le compte acheteur ou relie l'existant. Ne connecte JAMAIS
// automatiquement un invité sur un e-mail déjà existant (le mot de passe
// saisi n'est ni vérifié ni appliqué dans ce cas) : le paiement n'est pas
// bloqué, la personne se connectera après avec son compte habituel.
export type CompteAcheteur =
  | { erreur: string }
  | { profileId: string; compteExistant: boolean; nouveauCompte: boolean };

export async function compteAcheteur(db: Db, a: Acheteur): Promise<CompteAcheteur> {
  const { data: profil } = await db.from("profiles")
    .select("id,nom,telephone,pays,ville,statut")
    .ilike("email", a.email.replace(/[%_]/g, "\\$&")).maybeSingle();
  if (profil) {
    if (profil.statut === "banni") return { erreur: "Ce compte est suspendu. Contactez l'administration." };
    const maj: Record<string, string> = {};
    if (!profil.telephone) maj.telephone = a.telephone;
    if (!profil.pays) maj.pays = a.pays;
    if (!profil.ville) maj.ville = a.ville;
    if (Object.keys(maj).length) {
      await db.from("profiles").update(maj).eq("id", profil.id);
    }
    return { profileId: profil.id as string, compteExistant: true, nouveauCompte: false };
  }

  let authId: string | null = null;
  const existant = await authUserParEmail(db, a.email).catch(() => null);
  if (existant) {
    authId = existant.id;
  } else {
    const { data, error } = await db.auth.admin.createUser({
      email: a.email,
      // Sans mot de passe choisi : mot de passe aléatoire inconnu, la
      // personne définira le sien via « Mot de passe oublié » ou Google
      // avec le même e-mail. E-mail non confirmé d'office.
      password: a.password ?? randomBytes(24).toString("base64url"),
      email_confirm: false,
      user_metadata: {
        nom_complet: a.nom, telephone: a.telephone, pays: a.pays, ville: a.ville,
      },
    });
    if (!error && data.user) authId = data.user.id;
  }

  const profileId = authId ?? randomUUID();
  const { error: eProfil } = await db.from("profiles").insert({
    id: profileId, nom: a.nom, email: a.email,
    telephone: a.telephone, pays: a.pays, ville: a.ville,
  });
  if (eProfil) {
    // Course possible (même e-mail en parallèle) : relire et relier.
    const { data: relu } = await db.from("profiles")
      .select("id").ilike("email", a.email.replace(/[%_]/g, "\\$&")).maybeSingle();
    if (relu) return { profileId: relu.id as string, compteExistant: true, nouveauCompte: false };
    return { erreur: "Création de votre compte impossible pour le moment. Réessayez." };
  }

  // E-mail de vérification (best effort, ne bloque jamais le paiement).
  if (authId && a.password) {
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (url && anon) {
        await createClient(url, anon).auth.resend({ type: "signup", email: a.email });
      }
    } catch { /* SMTP non configuré : message honnête côté interface */ }
  }
  return { profileId, compteExistant: !!existant, nouveauCompte: !existant };
}

export async function creerCommandeInvite(
  db: Db, acheteur: Acheteur,
  selection: NonNullable<Awaited<ReturnType<typeof validerSelection>>>,
) {
  const compte = await compteAcheteur(db, acheteur);
  if ("erreur" in compte) return compte;
  const reference = `HICFND-${randomUUID().slice(0, 8).toUpperCase()}`;
  const sel: Selection & Record<string, unknown> = {
    courses: selection.courses, pack: selection.pack,
    nom: acheteur.nom, email: acheteur.email, telephone: acheteur.telephone,
    pays: acheteur.pays, ville: acheteur.ville, invite: true,
  };
  const { data: commande, error } = await db.from("orders").insert({
    profile_id: compte.profileId, selection: sel,
    montant: selection.total, statut: "pending", reference,
  }).select("id,reference,montant,statut").single();
  if (error || !commande) {
    return { erreur: "Enregistrement de la commande impossible pour le moment. Réessayez." };
  }
  await db.from("audit_logs").insert({
    action: "commande_invite_pending",
    detail: `${reference} · ${selection.total} FCFA · profil ${compte.profileId}`,
  }).then(() => undefined, () => undefined);
  return { commande, ...compte };
}

// Activation idempotente : transition gardée pending -> paid, une seule
// fois, uniquement appelée après preuve serveur (webhook signé / statut).
export async function activerCommandePayee(
  db: Db, commandeId: string, preuve: string,
  extra?: { charged?: number; net_amount?: number },
) {
  const { data: commande } = await db.from("orders")
    .select("id,profile_id,selection,statut").eq("id", commandeId).maybeSingle();
  if (!commande) return { statut: "introuvable" as const };
  if (commande.statut === "paid") return { statut: "paid" as const, deja: true };
  if (commande.statut !== "pending") return { statut: commande.statut as string };
  const { data: maj } = await db.from("orders")
    .update({ statut: "paid", ...(extra ?? {}) })
    .eq("id", commandeId).eq("statut", "pending").select("id");
  if (!maj?.length) return { statut: "paid" as const, deja: true };
  const sel = (commande.selection ?? {}) as Selection;
  const source = sel.pack === "pack-integral" ? "vip"
    : sel.pack ? "pack" : "achat";
  if (commande.profile_id) {
    await ouvrirSelection(commande.profile_id, sel, source);
  }
  await db.from("audit_logs").insert({
    action: "commande_payee_activee",
    detail: `commande ${commandeId} · preuve ${preuve}`,
  }).then(() => undefined, () => undefined);
  return { statut: "paid" as const, deja: false };
}

export async function cloreCommande(
  db: Db, commandeId: string, statut: "failed" | "cancelled",
) {
  await db.from("orders").update({ statut })
    .eq("id", commandeId).eq("statut", "pending");
}

// Recherche récursive prudente dans les réponses SasPay (formes variables).
export function chercherValeur(obj: unknown, cles: string[], profondeur = 0): unknown {
  if (!obj || typeof obj !== "object" || profondeur > 5) return undefined;
  const rec = obj as Record<string, unknown>;
  for (const cle of cles) {
    if (rec[cle] !== undefined && rec[cle] !== null && rec[cle] !== "") return rec[cle];
  }
  for (const v of Object.values(rec)) {
    const trouve = chercherValeur(v, cles, profondeur + 1);
    if (trouve !== undefined) return trouve;
  }
  return undefined;
}

export function statutSasPay(obj: unknown): "success" | "failed" | "cancelled" | "pending" {
  const brut = chercherValeur(obj, ["status", "statut", "state", "payment_status"]);
  const s = typeof brut === "string" ? brut.toUpperCase() : "";
  if (["SUCCESS", "SUCCEEDED", "PAID", "COMPLETED", "CONFIRMED"].includes(s)) return "success";
  if (["FAILED", "FAILURE", "ERROR", "EXPIRED", "DECLINED"].includes(s)) return "failed";
  if (["CANCELLED", "CANCELED"].includes(s)) return "cancelled";
  return "pending";
}
