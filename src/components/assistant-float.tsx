"use client";
import { useState } from "react";

function Crest({ size = 52 }: { size?: number }) {
  return (
    <span className="crest" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 48 48" width={size * 0.82} height={size * 0.82} fill="none">
        <path d="M24 4l13 4v11c0 9-5.5 15.5-13 19C16.5 34.5 11 28 11 19V8z" fill="#0a1c44" stroke="#c9a227" strokeWidth="1.6" />
        <path d="M15 30c3-1.6 6-1.6 9 .4 3-2 6-2 9-.4V19c-3-1.6-6-1.6-9 .4-3-2-6-2-9-.4z" fill="#f7efdb" stroke="#c9a227" strokeWidth="1.2" />
        <path d="M13 13l11-4.5L35 13l-11 4.5z" fill="#12245c" stroke="#e6c65c" strokeWidth="1.2" />
        <path d="M35 13v6" stroke="#e6c65c" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="35" cy="20.5" r="1.6" fill="#e6c65c" />
      </svg>
    </span>
  );
}

// Assistant IA flottant (blason bas à droite), comme l'ancien design validé.
// Répond uniquement à partir des informations publiées de l'académie.
const REPONSES: [RegExp, string][] = [
  [/pack.*int[ée]gral|150/i, "Le Pack intégral coûte 150 000 FCFA : accès à toutes les formations, toutes les formations futures gratuites, membre VIP certifié, toutes les salles, chat communautaire, tous les cours en direct et certificat de fin de formation."],
  [/pack.*essentiel|60/i, "Le Pack essentiel coûte 60 000 FCFA : formations principales dont Marketing digital complet et Maîtrise de l'IA, salles essentielles, ressources pédagogiques, chat communautaire et cours en direct sélectionnés."],
  [/prix|co[ûu]te|tarif/i, "Nos formations à la carte : Marketing digital 20 000 FCFA, Maîtrise de l'IA 15 000 FCFA, Vidéos IA 15 000 FCFA, Affiches IA 10 000 FCFA, Pinduoduo 7 500 FCFA, 1688 7 500 FCFA, Facebook et Instagram 7 500 FCFA, TikTok 7 500 FCFA, Vente de formations 8 000 FCFA, CapCut 10 000 FCFA. Pack essentiel 60 000 FCFA, Pack intégral 150 000 FCFA."],
  [/inscri|rejoindre|compte/i, "Inscrivez-vous d'abord avec toutes vos informations (nom, e-mail, téléphone, mot de passe, photo), validez le code reçu par e-mail, puis choisissez vos formations ou un pack. Si l'administration vous a envoyé un code d'accès, utilisez l'onglet « J'ai un code d'accès »."],
  [/pay|mobile money|carte/i, "Le paiement se fait par mobile money (Mixx, Moov Money, Togocel Money) ou carte bancaire via SasPay. Vos salles s'ouvrent après confirmation du paiement."],
  [/certificat/i, "Le certificat s'obtient à la fin de la formation, après les leçons et un examen de 5 questions. Chaque certificat porte un numéro unique vérifiable sur cette page, section « Vérifier un certificat »."],
  [/salle|acc[èe]s/i, "Chaque formation achetée ouvre uniquement sa propre salle : cours, ressources, discussion directe avec l'administration et assistant IA. Le chat communautaire complet est ouvert à tous les membres actifs."],
  [/direct|live|meet/i, "Les cours en direct se font principalement sur Google Meet, annoncés dans vos salles. Les liens sont réservés aux membres autorisés."],
];

export function AssistantFloat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<{ de: string; texte: string }[]>([
    { de: "ia", texte: "Bonjour, je suis l'assistant IA de HICFND ACADEMIA. Posez-moi vos questions sur les formations, les packs, l'inscription ou les certificats." },
  ]);
  const [q, setQ] = useState("");
  function envoyer() {
    const question = q.trim();
    if (!question) return;
    const found = REPONSES.find(([re]) => re.test(question));
    setMsgs((m) => [...m, { de: "vous", texte: question },
      { de: "ia", texte: found ? found[1] : "Je réponds uniquement à partir des informations publiées de l'académie et je n'ai pas cette information. L'administration pourra vous répondre directement dans votre salle ou via les coordonnées publiées sur le site." }]);
    setQ("");
  }
  return (
    <>
      <button type="button" className="ia-float" aria-label="Assistant IA HICFND"
        onClick={() => setOpen((o) => !o)}>
        <Crest size={54} />
        <span>IA</span>
      </button>
      {open && (
        <div className="ia-panel" role="dialog" aria-label="Assistant IA">
          <div className="ia-head">
            <Crest size={40} />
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
