"use client";
import { useState } from "react";
import { supabaseBrowser, AUTH_NOT_CONFIGURED } from "@/lib/supabase-browser";

export function AuthPanel({ mode }: { mode: "inscription" | "connexion" }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [etape, setEtape] = useState<"email" | "code" | "fait">("email");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  async function envoyerCode() {
    const sb = supabaseBrowser();
    if (!sb) { setMsg(AUTH_NOT_CONFIGURED); return; }
    if (!email.includes("@")) { setMsg("Entrez une adresse e-mail valide."); return; }
    setBusy(true); setMsg("");
    const { error } = await sb.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: mode === "inscription" },
    });
    setBusy(false);
    if (error) { setMsg("Envoi impossible : " + error.message); return; }
    setEtape("code");
    setMsg("Un code de vérification vient d'être envoyé par HICFND ACADEMIA à " + email + ". Entrez-le ci-dessous.");
  }

  async function verifierCode() {
    const sb = supabaseBrowser();
    if (!sb) { setMsg(AUTH_NOT_CONFIGURED); return; }
    setBusy(true); setMsg("");
    const { error } = await sb.auth.verifyOtp({ email, token: code.trim(), type: "email" });
    setBusy(false);
    if (error) { setMsg("Code refusé : " + error.message); return; }
    setEtape("fait");
    setMsg("Connexion réussie. Bienvenue chez HICFND ACADEMIA.");
    window.location.href = "/choisir";
  }

  async function google() {
    const sb = supabaseBrowser();
    if (!sb) { setMsg(AUTH_NOT_CONFIGURED); return; }
    setBusy(true); setMsg("");
    const { error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/auth/callback" },
    });
    if (error) { setBusy(false); setMsg("Google impossible : " + error.message); }
  }

  return (
    <div className="panel">
      {!configured && <p className="auth-msg">{AUTH_NOT_CONFIGURED}</p>}
      <label>Adresse e-mail</label>
      <input type="email" autoComplete="email" placeholder="vous@exemple.com"
        value={email} onChange={(e) => setEmail(e.target.value)} disabled={etape !== "email"} />
      {etape === "email" && (
        <button className="btn btn-navy" onClick={envoyerCode} disabled={busy}>
          {busy ? "Envoi du code…" : mode === "inscription" ? "Recevoir mon code d'inscription" : "Recevoir mon code de connexion"}
        </button>
      )}
      {etape === "code" && (
        <div className="otp-row">
          <div>
            <label>Code de vérification reçu par e-mail</label>
            <input inputMode="numeric" autoComplete="one-time-code" placeholder="123456"
              value={code} onChange={(e) => setCode(e.target.value)} />
          </div>
          <button className="btn btn-gold" onClick={verifierCode} disabled={busy}>
            {busy ? "Vérification…" : "Valider le code"}
          </button>
        </div>
      )}
      <div className="auth-sep">ou</div>
      <button className="btn btn-google" onClick={google} disabled={busy}>
        Continuer avec Google
      </button>
      {msg && <p className="auth-msg" role="status">{msg}</p>}
      <p className="note">
        Vous avez un code d&apos;accès donné par l&apos;administration ?{" "}
        <a href="/connexion"><b>Connectez-vous avec votre code</b></a>.
      </p>
    </div>
  );
}
