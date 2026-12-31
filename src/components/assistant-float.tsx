"use client";
import { useEffect, useState } from "react";
import { LOGO_IA } from "@/lib/logos";
import { reponseSociale, MESSAGE_HORS_BASE } from "@/lib/assistant-social";
import { apiFetch } from "@/lib/app-api";

function LogoIA({ size = 52 }: { size?: number }) {
  return (
    // Logo officiel de l'assistant IA HICFND, fourni par l'administration.
    <img className="crest crest-logo" src={LOGO_IA}
      alt="Logo assistant IA HICFND" width={size} height={size}
      style={{ width: size, height: size }} />
  );
}

// Assistant IA flottant (blason bas à droite), comme l'ancien design validé.
// Répond uniquement à partir des informations publiées de l'académie.
const REPONSES: [RegExp, string][] = [
  [/hicfnd|signifie|signification|qui (êtes|etes)[- ]vous|institut/i, "HICFND signifie : Haute Institut de Commerce, de Formation Numérique et Digital. HICFND ACADEMIA forme au marketing digital, à l'intelligence artificielle, aux vidéos et affiches IA, à l'e-commerce et à l'import depuis la Chine (Pinduoduo, 1688), aux réseaux sociaux, à la vente de formations et à CapCut. Au fur et à mesure que l'académie évolue, de nouvelles formations seront intégrées à la plateforme."],
  [/nouvelle|future|évolu|evolu|bientôt|bientot/i, "Oui : au fur et à mesure que HICFND ACADEMIA évolue, de nouvelles formations seront intégrées à la plateforme. Les membres du Pack intégral VIP y auront accès gratuitement, comme à toutes les formations futures."],
  [/pack.*int[ée]gral|150/i, "Le Pack intégral coûte 150 000 FCFA : accès à toutes les formations, toutes les formations futures gratuites, membre VIP certifié, toutes les salles, chat universel, toutes les séances live dans le site et certificat de fin de formation."],
  [/pack.*essentiel|60/i, "Le Pack essentiel coûte 60 000 FCFA : formations principales dont Marketing digital complet et Maîtrise de l'IA, salles essentielles, ressources pédagogiques, chat universel et séances live sélectionnées dans le site."],
  [/prix|co[ûu]te|tarif/i, "Nos formations à la carte : Marketing digital 20 000 FCFA, Maîtrise de l'IA 15 000 FCFA, Vidéos IA 15 000 FCFA, Affiches IA 10 000 FCFA, Pinduoduo 7 500 FCFA, 1688 7 500 FCFA, Facebook et Instagram 7 500 FCFA, TikTok 7 500 FCFA, Vente de formations 8 000 FCFA, CapCut 10 000 FCFA. Pack essentiel 60 000 FCFA, Pack intégral 150 000 FCFA."],
  [/inscri|rejoindre|compte/i, "Inscrivez-vous d'abord avec toutes vos informations (nom, e-mail, téléphone, mot de passe, photo), validez le code reçu par e-mail, puis choisissez vos formations ou un pack. Si l'administration vous a envoyé un code d'accès, utilisez l'onglet « J'ai un code d'accès »."],
  [/pay|mobile money|carte/i, "Le paiement se fait par mobile money (Mixx, Moov Money, Togocel Money) ou carte bancaire via SasPay. Vos salles s'ouvrent après confirmation du paiement."],
  [/certificat/i, "Le certificat s'obtient à la fin de la formation, après les leçons et un examen de 5 questions. Chaque certificat porte un numéro unique vérifiable sur cette page, section « Vérifier un certificat »."],
  [/salle|acc[èe]s/i, "Chaque formation achetée ouvre uniquement sa propre salle : cours, ressources, discussion directe avec l'administration et assistant IA. Le chat universel est ouvert à tout élève inscrit et connecté."],
  [/direct|live|meet/i, "Les séances live se déroulent directement dans le site, dans la salle de votre formation : aucune application externe à installer. Elles sont annoncées dans vos salles et réservées aux étudiants autorisés."],
];

export function AssistantFloat() {
  const [open, setOpen] = useState(false);
  // Onglet « Chat IA » de la barre application : ouvre ce même
  // assistant réel (aucun écran fictif).
  useEffect(() => {
    const ouvrir = () => setOpen(true);
    window.addEventListener("hicfnd:assistant-ia", ouvrir);
    return () => window.removeEventListener("hicfnd:assistant-ia", ouvrir);
  }, []);
  const [msgs, setMsgs] = useState<{ de: string; texte: string }[]>([
    { de: "ia", texte: "Bonjour, je suis l'assistant IA de HICFND ACADEMIA. Posez-moi vos questions sur les formations, les packs, l'inscription, les certificats, ou vos cours : je réponds à partir de la base de connaissances officielle de HICFND." },
  ]);
  const [q, setQ] = useState("");
  async function envoyer() {
    const question = q.trim();
    if (!question) return;
    setQ("");
    setMsgs((m) => [...m, { de: "vous", texte: question }]);
    const sociale = reponseSociale(question);
    if (sociale?.pure) {
      setMsgs((m) => [...m, { de: "ia", texte: sociale.texte }]);
      return;
    }
    // Base de connaissances officielle + contenus publiés (serveur).
    try {
      const r = await apiFetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.reponse) {
        setMsgs((m) => [...m, { de: "ia", texte: d.reponse }]);
        return;
      }
      throw new Error("assistant indisponible");
    } catch {
      const found = REPONSES.find(([re]) => re.test(question));
      setMsgs((m) => [...m, { de: "ia", texte: found ? found[1] : MESSAGE_HORS_BASE }]);
    }
  }
  return (
    <>
      <button type="button" className="ia-float" aria-label="Assistant IA HICFND"
        onClick={() => setOpen((o) => !o)}>
        <LogoIA size={64} />
      </button>
      {open && (
        <div className="ia-panel" role="dialog" aria-label="Assistant IA">
          <div className="ia-head">
            <LogoIA size={42} />
            <div><b>Assistant IA</b><small>HICFND ACADEMIA — Assister • Comprendre • Innover</small></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fermer">×</button>
          </div>
          <div className="ia-msgs">
            {msgs.map((m, i) => <p key={i} className={m.de === "vous" ? "ia-me" : "ia-bot"}>{m.texte}</p>)}
          </div>
          <div className="ia-form">
            <input value={q} onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && envoyer()}
              placeholder="Votre question…" aria-label="Votre question" />
            <button type="button" className="btn btn-navy btn-sm" onClick={envoyer}>Envoyer</button>
          </div>
        </div>
      )}
    </>
  );
}
