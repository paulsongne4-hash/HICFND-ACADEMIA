import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Rafraîchissement de session Supabase à chaque requête : sans ce
// middleware, le jeton d'accès expire (~1 h) et l'utilisateur —
// propriétaire compris — se retrouve déconnecté sans comprendre pourquoi.
// Le refresh token renouvelle la session en continu (persistance longue).
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return response;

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
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|presentation-video|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|txt)$).*)",
  ],
};
