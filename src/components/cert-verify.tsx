"use client";
import { useState } from "react";

// Vérification publique d'un certificat par son numéro de suivi unique.
export function CertVerify() {
  const [numero, setNumero] = useState("");
  const [msg, setMsg] = useState("");
  async function verifier() {
    if (!numero.trim()) return setMsg("Entrez le numéro du certificat.");
    setMsg("Vérification en cours…");
    try {
      const r = await fetch(`/api/certificats/verifier?numero=${encodeURIComponent(numero.trim())}`);
      const d = await r.json().catch(() => ({}));
      if (d.valide) setMsg("Certificat authentique : ce numéro existe bien dans les registres de HICFND ACADEMIA.");
      else setMsg(d.message || "Certificat introuvable : ce numéro n'existe pas dans nos registres.");
    } catch {
      setMsg("Vérification momentanément indisponible, réessayez dans un instant.");
    }
  }
  return (
    <div className="cert-box">
      <label htmlFor="cert-numero">Numéro du certificat</label>
      <div className="otp-row">
        <input id="cert-numero" value={numero} onChange={(e) => setNumero(e.target.value)}
          placeholder="Ex. HICFND-2026-XXXXX" autoComplete="off" />
        <button type="button" className="btn btn-gold" onClick={verifier}>Vérifier</button>
      </div>
      {msg && <p className="auth-msg">{msg}</p>}
    </div>
  );
}
