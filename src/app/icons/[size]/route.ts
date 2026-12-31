import { PWA_ICONS } from "@/lib/pwa-icons-data";

// Sert les icônes PWA (logo exact) générées en base64 texte.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ size: string }> },
) {
  const { size } = await params;
  const b64 = PWA_ICONS[size];
  if (!b64) return new Response("Icône introuvable", { status: 404 });
  return new Response(Buffer.from(b64, "base64"), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
