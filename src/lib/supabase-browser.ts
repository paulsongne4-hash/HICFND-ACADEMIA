"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Client navigateur : seules les variables NEXT_PUBLIC_ sont utilisées.
// La clé anon est publique par conception ; la sécurité repose sur les
// politiques RLS Supabase. Aucune clé secrète ne doit arriver ici.
let client: SupabaseClient | null = null;

export function supabaseBrowser(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;
  if (!client) client = createClient(url, anon);
  return client;
}

export const AUTH_NOT_CONFIGURED =
  "La connexion par e-mail et Google sera activée dès que Supabase sera branché au site. Pour le moment, aucune inscription n'a été envoyée.";
