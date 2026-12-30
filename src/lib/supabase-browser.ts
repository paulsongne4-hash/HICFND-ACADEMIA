"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

// Client navigateur SSR : la session vit dans des cookies lisibles par le
// serveur (inscription, code e-mail, Google, mot de passe), donc elle
// persiste d'une page à l'autre sans reconnexion en boucle.
// Seules les variables NEXT_PUBLIC_ sont utilisées.
let client: SupabaseClient | null = null;

export function supabaseBrowser(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;
  if (!client) client = createBrowserClient(url, anon) as SupabaseClient;
  return client;
}

export const AUTH_NOT_CONFIGURED =
  "L'inscription et la connexion seront activées dès que la base de données de l'académie sera branchée au site. Pour le moment, aucune information n'a été envoyée.";
