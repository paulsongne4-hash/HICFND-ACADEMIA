import { NextResponse } from "next/server";
import {
  creerCommandeInvite, validerAcheteur, validerSelection,
} from "@/lib/paiement";
import { supabaseAdmin } from "@/lib/supabase-server";

// Commande invité "pending" sans session préalable : compte acheteur créé
// ou relié par e-mail, sélection et montant recalculés côté serveur aux
// prix exacts. Aucun accès ouvert ici : l'ouverture suit la confirmation
// SasPay vérifiée serveur (voir /api/paiement/saspay/checkout).
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "Demande illisible, réessayez." }, { status: 400 });
  }
  const acheteur = validerAcheteur(body);
  if (typeof acheteur === "string") {
    return NextResponse.json({ error: acheteur }, { status: 400 });
  }
  const selection = await validerSelection(body.courses, body.pack);
  if (!selection) {
    return NextResponse.json(
      { error: "Choisissez au moins une formation ou un pack." }, { status: 400 });
  }
  let db;
  try { db = supabaseAdmin(); } catch {
    return NextResponse.json({
      error: "Les commandes seront activées dès que la base de données de l'académie sera branchée.",
    }, { status: 501 });
  }
  const resultat = await creerCommandeInvite(db, acheteur, selection);
  if ("erreur" in resultat) {
    return NextResponse.json({ error: resultat.erreur }, { status: 500 });
  }
  return NextResponse.json({
    commandeId: resultat.commande.id,
    reference: resultat.commande.reference,
    montant: resultat.commande.montant,
    statut: "pending",
    compteExistant: resultat.compteExistant,
    nouveauCompte: resultat.nouveauCompte,
  }, { status: 201 });
}
