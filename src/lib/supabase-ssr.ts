import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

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
