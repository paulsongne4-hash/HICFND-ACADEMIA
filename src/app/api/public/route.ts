import { NextResponse } from "next/server";
import { PACKS } from "@/lib/config";
import { formationsPubliees } from "@/lib/formations-server";

// Catalogue public évolutif : formations publiées en base (ajoutées par
// l'administration) + packs. Repli config si base injoignable.
// Lu aussi par l'application Android embarquée : le CORS restreint aux
// origines de l'app est appliqué par le middleware.
export const dynamic = "force-dynamic";
export async function GET() {
  return NextResponse.json(
    { formations: await formationsPubliees(), packs: PACKS },
    { headers: { "Cache-Control": "no-store" } },
  );
}
