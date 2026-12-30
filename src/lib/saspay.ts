import { createHmac, timingSafeEqual } from "node:crypto";

const BASE = process.env.SASPAY_BASE_URL ?? "https://api.saspay.me/api/v1";

function apiKey(): string {
  const key = process.env.SASPAY_API_KEY;
  if (!key) throw new Error("SASPAY_API_KEY manquante côté serveur");
  return key;
}

export async function creerCheckoutSasPay(input: {
  montant: number;
  email: string;
  nom: string;
  description: string;
  commandeId: string;
  returnUrl: string;
}) {
  const res = await fetch(`${BASE}/checkout-sessions/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: input.montant.toFixed(2),
      currency: "XOF",
      country: "TG",
      customer_email: input.email,
      customer_name: input.nom,
      description: input.description,
      return_url: input.returnUrl,
      metadata: { commande_id: input.commandeId },
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`SasPay checkout refusé (${res.status})`);
  return data?.data ?? data;
}

export async function statutCheckoutSasPay(sessionId: string) {
  const res = await fetch(`${BASE}/checkout-sessions/${sessionId}/status/`, {
    headers: { Authorization: `Bearer ${apiKey()}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`SasPay statut refusé (${res.status})`);
  return data?.data ?? data;
}

// Signature webhook : HMAC SHA256 hex de "timestamp.corps_brut",
// tolérance ±5 minutes, comparaison en temps constant.
export function verifierSignatureWebhook(
  corpsBrut: string,
  timestamp: string | null,
  signature: string | null,
): boolean {
  const secret = process.env.SASPAY_WEBHOOK_SECRET;
  if (!secret || !timestamp || !signature) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;
  const attendu = createHmac("sha256", secret)
    .update(`${timestamp}.${corpsBrut}`)
    .digest("hex");
  const a = Buffer.from(attendu);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
