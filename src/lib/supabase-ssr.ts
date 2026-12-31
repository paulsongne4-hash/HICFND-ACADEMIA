import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";

// Client Supabase serveur lié aux cookies de session (SSR) : la session
// posée par l'inscription / la vérification e-mail / Google est relue ici,
// donc plus de reconnexion en boucle.
export async function supabaseSession() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;
  const jar = await cookies();
  return createServerClient(url, anon, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list: { name: string; value: string; options?: object }[]) => {
        try {
          list.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch { /* lecture seule dans un composant serveur */ }
      },
    },
  });
}

// Application Android embarquee (Capacitor, origine https://localhost) :
// pas de cookie de session partageable avec le site. L'app envoie le
// jeton d'acces Supabase de l'utilisateur en "Authorization: Bearer …" ;
// il est verifie ici aupres de Supabase (auth.getUser), jamais cru sur parole.
export async function utilisateurBearer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;
  let auth = "";
  try { auth = (await headers()).get("authorization") ?? ""; } catch { return null; }
  const jeton = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!jeton) return null;
  try {
    const sb = createClient(url, anon, { auth: { persistSession: false } });
    const { data } = await sb.auth.getUser(jeton);
    return data.user ?? null;
  } catch { return null; }
}

// Origines de l'application embarquee autorisees en CORS (et elles seules).
export const ORIGINES_APP = ["https://localhost", "capacitor://localhost"];
export function origineApp(req: Request): boolean {
  return ORIGINES_APP.includes(req.headers.get("origin") ?? "");
}
