import { NextResponse } from "next/server";
import {
  activerCommandePayee, chercherValeur, cloreCommande,
} from "@/lib/paiement";
import { verifierSignatureWebhook } from "@/lib/saspay";
import { supabaseAdmin } from "@/lib/supabase-server";

// Webhook SasPay : signature HMAC vérifiée sur le corps brut (±5 min),
// activation idempotente uniquement sur transaction.success confirmé.
// Rejeu du même événement : transition gardée pending -> paid, accès
// ouvert une seule fois. Le retour navigateur n'active jamais rien.
export async function POST(req: Request) {
  const corpsBrut = await req.text();
  const ok = verifierSignatureWebhook(
    corpsBrut,
    req.headers.get("x-webhook-timestamp"),
    req.headers.get("x-webhook-signature"),
  );
  if (!ok) return NextResponse.json({ error: "signature invalide" }, { status: 401 });
  let event: Record<string, unknown>;
  try { event = JSON.parse(corpsBrut); } catch {
    return NextResponse.json({ error: "corps illisible" }, { status: 400 });
  }
  const type = typeof event.type === "string" ? event.type
    : typeof event.event === "string" ? event.event : "inconnu";

  let db;
  try { db = supabaseAdmin(); } catch {
    // 500 : SasPay réessaiera, rien n'est perdu ni activé à tort.
    return NextResponse.json({ error: "base indisponible" }, { status: 500 });
  }
  await db.from("audit_logs").insert({
    action: "saspay_webhook", detail: type,
  }).then(() => undefined, () => undefined);

  // Retrouver la commande : metadata.commande_id, sinon session, sinon réf.
  let commandeId = chercherValeur(event, ["commande_id", "commandeId"]);
  if (typeof commandeId !== "string") {
    const sessionId = chercherValeur(event,
      ["checkout_session_id", "session_id"]);
    if (typeof sessionId === "string") {
      const { data } = await db.from("orders").select("id")
        .eq("saspay_session_id", sessionId).maybeSingle();
      commandeId = data?.id;
    }
  }
  if (typeof commandeId !== "string") {
    const reference = chercherValeur(event, ["reference"]);
    if (typeof reference === "string") {
      const { data } = await db.from("orders").select("id")
        .eq("reference", reference).maybeSingle();
      commandeId = data?.id;
    }
  }
  if (typeof commandeId !== "string") {
    return NextResponse.json({ received: true, commande: "non_retrouvee" });
  }

  if (type === "transaction.success") {
    const charged = chercherValeur(event, ["charged"]);
    const net = chercherValeur(event, ["net_amount"]);
    await activerCommandePayee(db, commandeId, "webhook_saspay_signe", {
      ...(typeof charged === "number" ? { charged: Math.round(charged) } : {}),
      ...(typeof net === "number" ? { net_amount: Math.round(net) } : {}),
    });
  } else if (type === "transaction.failed") {
    await cloreCommande(db, commandeId, "failed");
  } else if (type === "transaction.cancelled") {
    await cloreCommande(db, commandeId, "cancelled");
  }
  return NextResponse.json({ received: true });
}
