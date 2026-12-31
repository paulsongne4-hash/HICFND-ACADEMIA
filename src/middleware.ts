import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Application Android embarquée (Capacitor) : origine https://localhost.
// Ses appels /api/* sont cross-origin : CORS restreint à ces deux origines
// exactes (jamais "*"), authentification par jeton Bearer / en-tête de
// session vérifiés côté serveur (voir lib/supabase-ssr.ts, lib/session.ts).
const ORIGINES_APP = ["https://localhost", "capacitor://localhost"];

function appliquerCors(request: NextRequest, response: NextResponse) {
  const origine = request.headers.get("origin") ?? "";
  if (!request.nextUrl.pathname.startsWith("/api/")) return response;
  if (!ORIGINES_APP.includes(origine)) return response;
  response.headers.set("Access-Control-Allow-Origin", origine);
  response.headers.set("Vary", "Origin");
  response.headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, X-Hicfnd-Session",
  );
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  response.headers.set("Access-Control-Max-Age", "86400");
  return response;
}

// Rafraîchissement de session Supabase à chaque requête : sans ce
// middleware, le jeton d'accès expire (~1 h) et l'utilisateur —
// propriétaire compris — se retrouve déconnecté sans comprendre pourquoi.
// Le refresh token renouvelle la session en continu (persistance longue).
export async function middleware(request: NextRequest) {
  // Préflight CORS de l'application embarquée.
  if (
    request.method === "OPTIONS" &&
    request.nextUrl.pathname.startsWith("/api/") &&
    ORIGINES_APP.includes(request.headers.get("origin") ?? "")
  ) {
    return appliquerCors(request, new NextResponse(null, { status: 204 }));
  }
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return appliquerCors(request, response);

  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options as never),
        );
      },
    },
  });

  // Ne jamais insérer de logique entre createServerClient et getUser :
  // c'est cet appel qui déclenche le rafraîchissement du jeton.
  await supabase.auth.getUser();
  return appliquerCors(request, response);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|presentation-video|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|txt)$).*)",
  ],
};
