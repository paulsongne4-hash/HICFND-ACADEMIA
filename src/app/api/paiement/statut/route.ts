import { NextResponse } from "next/server";
import {
  activerCommandePayee, cloreCommande, statutSasPay,
} from "@/lib/paiement";
import { statutCheckoutSasPay } from "@/lib/saspay";
import { supabaseAdmin } from "@/lib/supabase-server";

// Statut d'une commande : lecture serveur SasPay en filet de sécurité si le
// webhook n'est pas encore arrivé. Activation uniquement si SasPay confirme
// le succès côté serveur ; le retour navigateur ne prouve rien.
// Ne renvoie aucune donnée personnelle (id de commande = UUID non devinable).
export async function GET(req: Request) {
  const commandeId = new URL(req.url).searchParams.get("commande") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(commandeId)) {
    return NextResponse.json({ error: "Commande introuvable." }, { status: 400 });
  }
  let db;
  try { db = supabaseAdmin(); } catch {
    return NextResponse.json({ statut: "pending", verification: "indisponible" });
  }
  const { data: commande } = await db.from("orders")
    .select("id,statut,saspay_session_id").eq("id", commandeId).maybeSingle();
  if (!commande) {
    return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
  }
  if (commande.statut !== "pending") {
    return NextResponse.json({ statut: commande.statut });
  }
  if (!commande.saspay_session_id || !process.env.SASPAY_API_KEY) {
    return NextResponse.json({ statut: "pending", verification: "en_attente" });
  }
  try {
    const session = await statutCheckoutSasPay(commande.saspay_session_id);
    const etat = statutSasPay(session);
    if (etat === "success") {
      const r = await activerCommandePayee(db, commandeId, "statut_saspay_serveur");
      return NextResponse.json({ statut: r.statut });
    }
    if (etat === "failed" || etat === "cancelled") {
      await cloreCommande(db, commandeId, etat);
      return NextResponse.json({ statut: etat });
    }
  } catch { /* SasPay injoignable : on reste honnêtement en attente */ }
  return NextResponse.json({ statut: "pending", verification: "en_cours" });
}
