import { NextResponse } from "next/server";
// Route production à compléter selon docs/ROUTES_API.md.
// Aucune réussite simulée : tant que la logique serveur n'est pas
// branchée sur Supabase/SasPay, la route répond honnêtement 501.
export async function POST() {
  return NextResponse.json({ error: "Route en cours de branchement production" }, { status: 501 });
}
export async function GET() {
  return NextResponse.json({ error: "Route en cours de branchement production" }, { status: 501 });
}
