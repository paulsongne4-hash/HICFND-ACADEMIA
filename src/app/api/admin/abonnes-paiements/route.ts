import { NextResponse } from "next/server";
import { exigerAdmin } from "@/lib/admin-guard";

// Propriétaire uniquement : inscrits/payeurs et paiements réels confirmés
// (table orders, alimentée après confirmation SasPay côté serveur).
export async function GET() {
  const db = await exigerAdmin();
  if (db instanceof NextResponse) return db;
  const { data: commandes } = await db.from("orders")
    .select("id,profile_id,selection,montant,statut,reference,created_at")
    .order("created_at", { ascending: false }).limit(500);
  const ids = [...new Set((commandes ?? []).map((c) => c.profile_id).filter(Boolean))];
  const noms = new Map<string, string>();
  if (ids.length) {
    const { data: ps } = await db.from("profiles")
      .select("id,nom,email").in("id", ids);
    (ps ?? []).forEach((p) => noms.set(p.id, `${p.nom}${p.email ? " · " + p.email : ""}`));
  }
  const liste = (commandes ?? []).map((c) => ({
    ...c, membre: c.profile_id ? noms.get(c.profile_id) ?? "—" : "—",
  }));
  const totalPaye = liste.filter((c) => c.statut === "paid")
    .reduce((s, c) => s + (c.montant ?? 0), 0);
  return NextResponse.json({ commandes: liste, totalPaye });
}
