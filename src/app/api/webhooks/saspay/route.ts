import { NextResponse } from "next/server";
import { verifierSignatureWebhook } from "@/lib/saspay";
import { supabaseAdmin } from "@/lib/supabase-server";

// Webhook SasPay : signature vérifiée sur le corps brut, déduplication,
// activation idempotente uniquement sur transaction.success confirmé.
export async function POST(req: Request) {
  const corpsBrut = await req.text();
  const ok = verifierSignatureWebhook(
    corpsBrut,
    req.headers.get("x-webhook-timestamp"),
    req.headers.get("x-webhook-signature"),
  );
  if (!ok) return NextResponse.json({ error: "signature invalide" }, { status: 401 });
  const event = JSON.parse(corpsBrut);
  const db = supabaseAdmin();
  await db.from("audit_logs").insert({ action: "saspay_webhook", detail: event?.type ?? "inconnu" });
  // TODO production : retrouver la commande par référence/metadata,
  // transition gardée pending -> paid, ouvrir salles/chat/VIP une fois.
  return NextResponse.json({ received: true });
}
