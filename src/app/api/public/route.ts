import { NextResponse } from "next/server";
import { FORMATIONS, PACKS } from "@/lib/config";
export async function GET() {
  return NextResponse.json({ formations: FORMATIONS, packs: PACKS });
}
