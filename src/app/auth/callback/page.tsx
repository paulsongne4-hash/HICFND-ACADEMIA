"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser, AUTH_NOT_CONFIGURED } from "@/lib/supabase-browser";
import { SimplePage } from "@/components/ui";

export default function Page() {
  const [msg, setMsg] = useState("Finalisation de votre connexion…");
  useEffect(() => {
    const sb = supabaseBrowser();
    if (!sb) { setMsg(AUTH_NOT_CONFIGURED); return; }
    sb.auth.getSession().then(({ data, error }) => {
      if (error || !data.session) {
        setMsg("Connexion non confirmée. Réessayez depuis la page de connexion.");
        return;
      }
      window.location.href = "/choisir";
    });
  }, []);
  return (
    <SimplePage title="Connexion HICFND ACADEMIA" lead={msg}>
      <div className="panel"><p className="note"><a href="/connexion"><b>Retour à la connexion</b></a></p></div>
    </SimplePage>
  );
}
