import { BIENVENUE_B64_CHUNKS } from "@/lib/app-images-data";

// Image onboarding application servie en vrai WebP cacheable,
// décodée depuis les chunks base64 texte du dépôt (snapshot texte).
export const dynamic = "force-static";

export function GET() {
  const bytes = Buffer.from(BIENVENUE_B64_CHUNKS.join(""), "base64");
  return new Response(bytes, {
    headers: {
      "Content-Type": "image/webp",
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
