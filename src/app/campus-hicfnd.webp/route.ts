import { CAMPUS_HERO_B64_CHUNKS } from "@/lib/hero-campus-data";

// Image hero campus (artefact approuvé) servie en vrai fichier WebP
// cacheable, décodée depuis les chunks base64 texte du dépôt.
export const dynamic = "force-static";

export function GET() {
  const bytes = Buffer.from(CAMPUS_HERO_B64_CHUNKS.join(""), "base64");
  return new Response(bytes, {
    headers: {
      "Content-Type": "image/webp",
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
