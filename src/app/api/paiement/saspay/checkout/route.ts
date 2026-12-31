import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/config";
import {
  chercherValeur, creerCommandeInvite, validerAcheteur, validerSelection,
} from "@/lib/paiement";
import { creerCheckoutSasPay } from "@/lib/saspay";
import { supabaseAdmin } from "@/lib/supabase-server";

// Paiement invité : AUCUNE session préalable exigée. Tout le monde peut
// payer depuis /choisir avec le formulaire acheteur intégré. Le compte est
// créé ou relié par e-mail sans doublon, la commande naît "pending", puis
// redirection vers le checkout hébergé SasPay. Les salles ne s'ouvrent
// qu'après confirmation serveur (webhook signé ou statut SasPay vérifié),
// jamais sur le retour navigateur. Aucune réussite simulée.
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
      error: "Le paiement sera activé dès que la base de données de l'académie sera branchée. Aucun montant n'a été prélevé.",
    }, { status: 501 });
  }

  const resultat = await creerCommandeInvite(db, acheteur, selection);
  if ("erreur" in resultat) {
    return NextResponse.json({ error: resultat.erreur }, { status: 500 });
  }
  const { commande } = resultat;
  const base = {
    commandeId: commande.id, reference: commande.reference,
    montant: commande.montant, statut: "pending",
    compteExistant: resultat.compteExistant,
    nouveauCompte: resultat.nouveauCompte,
  };

  if (!process.env.SASPAY_API_KEY) {
    // Honnête : commande pending enregistrée, aucun paiement simulé.
    return NextResponse.json({
      ...base, paiementConfigure: false,
      message: "Votre commande est enregistrée. Le paiement en ligne SasPay (mobile money et carte) est en cours de configuration par l'administration : vous pourrez payer dès son activation, sans refaire votre sélection. Aucun montant n'a été prélevé et vos salles s'ouvriront après confirmation du paiement.",
    }, { status: 202 });
  }

  const origine = SITE_URL || new URL(req.url).origin;
  try {
    const session = await creerCheckoutSasPay({
      montant: selection.total,
      email: acheteur.email,
      nom: acheteur.nom,
      description: selection.description,
      commandeId: commande.id,
      // Retour navigateur seulement : jamais une preuve de paiement.
      returnUrl: `${origine}/choisir?commande=${commande.id}&retour=1`,
    });
    const sessionId = chercherValeur(session, ["id", "session_id", "checkout_session_id"]);
    const checkoutUrl = chercherValeur(session,
      ["checkout_url", "payment_url", "redirect_url", "url"]);
    if (typeof sessionId === "string") {
      await db.from("orders").update({ saspay_session_id: sessionId })
        .eq("id", commande.id);
    }
    if (typeof checkoutUrl !== "string" || !checkoutUrl.startsWith("https://")) {
      return NextResponse.json({
        ...base, paiementConfigure: true,
        message: "Votre commande est enregistrée, mais la page de paiement SasPay n'a pas pu être ouverte. Réessayez dans un instant : aucun montant n'a été prélevé.",
      }, { status: 202 });
    }
    return NextResponse.json({ ...base, paiementConfigure: true, checkoutUrl });
  } catch {
    return NextResponse.json({
      ...base, paiementConfigure: true,
      message: "Votre commande est enregistrée, mais SasPay n'a pas répondu. Réessayez dans un instant : aucun montant n'a été prélevé.",
    }, { status: 202 });
  }
}
