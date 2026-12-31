// Visuels premium intégrés (SVG dessiné, aucun hotlink, aucun logo de marque inventé).
// Chaque formation a sa propre scène : sujet, profondeur, lumière dorée sur bleu nuit.
const G = ({ id, a, b }: { id: string; a: string; b: string }) => (
  <defs>
    <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} />
    </linearGradient>
    <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#f6e3a1" /><stop offset=".55" stopColor="#d9b64a" />
      <stop offset="1" stopColor="#a87f1e" />
    </linearGradient>
    <radialGradient id={`${id}-glow`} cx=".78" cy=".12" r=".85">
      <stop offset="0" stopColor="#f0d98c" stopOpacity=".55" />
      <stop offset="1" stopColor="#f0d98c" stopOpacity="0" />
    </radialGradient>
  </defs>
);
const Stars = () => (<g fill="#f0d98c">
  <circle cx="34" cy="30" r="2.2" opacity=".8" /><circle cx="356" cy="42" r="2.6" opacity=".7" />
  <circle cx="318" cy="150" r="1.8" opacity=".55" /><circle cx="58" cy="158" r="1.7" opacity=".5" />
  <path d="M330 96l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z" opacity=".85" />
</g>);
const Floor = () => <ellipse cx="200" cy="196" rx="150" ry="16" fill="#000" opacity=".28" />;

function Scene({ slug }: { slug: string }) {
  const id = slug.replace(/[^a-z0-9]/g, "");
  const gold = `url(#${id}-gold)`;
  const common = (<><rect width="400" height="220" fill={`url(#${id}-bg)`} />
    <rect width="400" height="220" fill={`url(#${id}-glow)`} /><Stars /><Floor /></>);
  switch (slug) {
    case "marketing-digital": return (<>
      <G id={id} a="#12306e" b="#050f2b" />{common}
      <rect x="238" y="34" width="104" height="150" rx="14" fill="#0a1c44" stroke="#d9b64a" strokeWidth="2" />
      <path d="M254 148 L278 116 L296 128 L326 78" fill="none" stroke={gold} strokeWidth="6" strokeLinecap="round" />
      <path d="M308 76h20v20" fill="none" stroke="#f0d98c" strokeWidth="6" strokeLinecap="round" />
      {[0,1,2].map(i=><rect key={i} x={254+i*26} y={150-i*18} width="15" height={22+i*18} rx="3" fill="#2a4d9e" />)}
      <path d="M66 78 L176 44 L176 142 L66 116 Z" fill={gold} />
      <path d="M176 44 L196 58 L196 128 L176 142 Z" fill="#8a6714" />
      <rect x="48" y="76" width="24" height="44" rx="8" fill="#0a1c44" stroke="#d9b64a" strokeWidth="2" />
      <path d="M92 118 l10 44 a10 10 0 0 0 20-4 l-8-34z" fill="#0a1c44" stroke="#d9b64a" strokeWidth="2" />
      <path d="M212 66a34 34 0 0 1 0 54M226 52a52 52 0 0 1 0 82" fill="none" stroke="#f0d98c" strokeWidth="5" strokeLinecap="round" opacity=".9" />
    </>);
    case "maitrise-ia": return (<>
      <G id={id} a="#102a63" b="#040b24" />{common}
      <circle cx="200" cy="104" r="66" fill="none" stroke="#d9b64a" strokeWidth="2" strokeDasharray="5 8" opacity=".8" />
      <circle cx="200" cy="104" r="48" fill="#0a1c44" stroke={gold} strokeWidth="3" />
      <path d="M176 128c-16-6-20-30-6-42 4-14 22-20 30-10 8-10 26-4 30 10 14 12 10 36-6 42-6 10-20 12-24 2-4 10-18 8-24-2z" fill="none" stroke="#f0d98c" strokeWidth="4" />
      <path d="M200 76v54M182 94c8 6 28 6 36 0" stroke="#d9b64a" strokeWidth="3" fill="none" />
      {[[104,52],[296,52],[92,156],[308,156],[200,24]].map(([x,y],i)=>(<g key={i}>
        <path d={`M200 104 L${x} ${y}`} stroke="#7d9bdb" strokeWidth="2" opacity=".65" />
        <circle cx={x} cy={y} r="11" fill="#0a1c44" stroke={gold} strokeWidth="2.5" />
        <circle cx={x} cy={y} r="4" fill="#f0d98c" /></g>))}
      <rect x="176" y="170" width="48" height="18" rx="6" fill={gold} />
    </>);
    case "videos-ia": return (<>
      <G id={id} a="#162f6e" b="#050f2b" />{common}
      <rect x="92" y="34" width="216" height="122" rx="16" fill="#0a1c44" stroke="#d9b64a" strokeWidth="2.5" />
      <rect x="106" y="48" width="188" height="94" rx="10" fill="#1d3d85" />
      <circle cx="262" cy="72" r="13" fill="#f0d98c" />
      <path d="M106 142 L168 92 L214 122 L248 98 L294 142Z" fill="#081633" />
      <circle cx="200" cy="95" r="27" fill={gold} />
      <path d="M192 81l22 14-22 14z" fill="#071633" />
      <rect x="92" y="168" width="216" height="26" rx="8" fill="#0a1c44" stroke="#35549c" />
      {[0,1,2,3,4].map(i=><rect key={i} x={104+i*40} y="175" width="30" height="12" rx="3" fill={i===2?gold:"#2a4d9e"} />)}
      <path d="M176 168v26" stroke="#f0d98c" strokeWidth="3" />
      <path d="M56 60h34M56 82h24M310 60h34M320 82h24" stroke="#7d9bdb" strokeWidth="5" strokeLinecap="round" />
    </>);
    case "affiches-ia": return (<>
      <G id={id} a="#1a3474" b="#060f2c" />{common}
      <rect x="96" y="42" width="118" height="150" rx="8" fill="#f5ecd7" transform="rotate(-7 155 117)" />
      <rect x="186" y="30" width="124" height="160" rx="8" fill="#fffdf7" stroke="#d9b64a" strokeWidth="2.5" transform="rotate(5 248 110)" />
      <circle cx="252" cy="76" r="24" fill={gold} />
      <path d="M206 148 L240 106 L264 128 L282 110 L300 148Z" fill="#12306e" />
      <rect x="208" y="158" width="84" height="9" rx="4" fill="#071633" />
      <rect x="224" y="173" width="52" height="7" rx="3.5" fill="#b8912a" />
      <circle cx="118" cy="160" r="17" fill="#b03a3a" /><circle cx="148" cy="170" r="17" fill="#2a7d5b" />
      <circle cx="178" cy="160" r="17" fill={gold} />
      <path d="M318 150l34-44 14 10-34 44-18 6z" fill="#0a1c44" stroke="#d9b64a" strokeWidth="2" />
    </>);
    case "pinduoduo": return (<>
      <G id={id} a="#12306e" b="#050f2b" />{common}
      <path d="M40 168 C130 92 250 150 348 58" fill="none" stroke="#f0d98c" strokeWidth="3" strokeDasharray="7 8" />
      <path d="M318 44l42 8-30 26-8-16-24 6 8-14z" fill={gold} />
      <circle cx="52" cy="172" r="9" fill="#b03a3a" stroke="#fff" strokeWidth="3" />
      <g><path d="M118 118l62-28 62 28v58l-62 28-62-28z" fill="#c98d4b" />
        <path d="M118 118l62 28 62-28M180 146v58" fill="none" stroke="#8a5a24" strokeWidth="4" />
        <path d="M149 104l62 28M211 104l-62 28" stroke="#e8c48a" strokeWidth="7" /></g>
      <g opacity=".95"><path d="M236 146l40-18 40 18v38l-40 18-40-18z" fill="#a87435" />
        <path d="M236 146l40 18 40-18M276 164v38" fill="none" stroke="#714a1c" strokeWidth="3" /></g>
      <rect x="128" y="150" width="52" height="30" rx="4" fill="#fffdf7" transform="rotate(-4 154 165)" />
      <path d="M136 160h36M136 170h24" stroke="#12306e" strokeWidth="4" strokeLinecap="round" />
    </>);
    case "1688": return (<>
      <G id={id} a="#102a63" b="#040b24" />{common}
      <path d="M64 186V96l64 34V96l64 34V78h44v108z" fill="#0a1c44" stroke="#d9b64a" strokeWidth="2.5" />
      <rect x="248" y="42" width="24" height="52" fill="#16306e" stroke="#d9b64a" strokeWidth="2" />
      <circle cx="260" cy="30" r="10" fill="#c3cdea" opacity=".55" /><circle cx="282" cy="20" r="13" fill="#c3cdea" opacity=".4" />
      {[0,1,2,3].map(i=><rect key={i} x={86+i*42} y="148" width="26" height="24" rx="3" fill="#f0d98c" opacity=".92" />)}
      <g><path d="M262 140l38-17 38 17v36l-38 17-38-17z" fill="#c98d4b" />
        <path d="M262 140l38 17 38-17M300 157v36" fill="none" stroke="#8a5a24" strokeWidth="3" /></g>
      <path d="M96 66h92M96 82h64" stroke="#7d9bdb" strokeWidth="6" strokeLinecap="round" />
      <circle cx="322" cy="82" r="24" fill={gold} /><path d="M310 82l9 9 16-18" fill="none" stroke="#071633" strokeWidth="5" strokeLinecap="round" />
    </>);
    case "facebook-instagram": return (<>
      <G id={id} a="#1b3478" b="#060f2c" />{common}
      <rect x="158" y="22" width="86" height="176" rx="18" fill="#0a1c44" stroke="#d9b64a" strokeWidth="2.5" />
      <rect x="170" y="44" width="62" height="62" rx="10" fill="#2a4d9e" />
      <circle cx="201" cy="68" r="13" fill="#f0d98c" />
      <path d="M170 106 L192 84 L208 96 L220 86 L232 106Z" fill="#081633" />
      <path d="M182 128c-8-10-26-2-22 10 3 9 14 13 22 20 8-7 19-11 22-20 4-12-14-20-22-10z" fill="#e0526e" />
      <rect x="170" y="170" width="62" height="8" rx="4" fill="#35549c" />
      <circle cx="104" cy="72" r="30" fill="#fffdf7" /><path d="M92 72c-7-9-23-2-19 9 2 8 12 11 19 17 7-6 17-9 19-17 4-11-12-18-19-9z" fill="#e0526e" />
      <circle cx="302" cy="104" r="32" fill={gold} />
      <path d="M286 92h32v22h-20l-10 10v-10h-2z" fill="#071633" />
      <circle cx="318" cy="52" r="17" fill="#2a7d5b" /><path d="M310 52l6 6 11-12" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path d="M84 150h52M84 168h36M272 164h52" stroke="#7d9bdb" strokeWidth="6" strokeLinecap="round" />
    </>);
    case "tiktok": return (<>
      <G id={id} a="#0d2150" b="#03081c" />{common}
      <rect x="160" y="16" width="82" height="188" rx="18" fill="#050b20" stroke="#d9b64a" strokeWidth="2.5" />
      <rect x="171" y="34" width="60" height="118" rx="10" fill="#1d3d85" />
      <circle cx="201" cy="76" r="17" fill="#f0d98c" />
      <path d="M178 152c4-24 42-24 46 0z" fill="#081633" />
      <circle cx="201" cy="93" r="24" fill="none" stroke="#fff" strokeWidth="3" opacity=".85" />
      <path d="M194 80l20 13-20 13z" fill="#fff" />
      <path d="M178 172h46" stroke="#e0526e" strokeWidth="6" strokeLinecap="round" />
      <path d="M178 186h30" stroke="#35549c" strokeWidth="6" strokeLinecap="round" />
      <g fill="#f0d98c"><path d="M104 150v-52l34-8v52" fill="none" stroke="#f0d98c" strokeWidth="6" />
        <circle cx="94" cy="152" r="12" /><circle cx="128" cy="144" r="12" /></g>
      <g fill="#e8eefc"><path d="M292 118V76l28-7v42" fill="none" stroke="#e8eefc" strokeWidth="5" />
        <circle cx="284" cy="120" r="10" /><circle cx="312" cy="113" r="10" /></g>
      <circle cx="104" cy="52" r="22" fill="#e0526e" />
      <path d="M94 50c-6-8-20-2-17 8 2 7 10 10 17 15 7-5 15-8 17-15 3-10-11-16-17-8z" fill="#fff" />
    </>);
    case "vente-formations": return (<>
      <G id={id} a="#16306e" b="#050f2b" />{common}
      <rect x="104" y="42" width="192" height="118" rx="14" fill="#0a1c44" stroke="#d9b64a" strokeWidth="2.5" />
      <rect x="120" y="58" width="160" height="86" rx="8" fill="#fffdf7" />
      <path d="M138 76h84M138 92h58" stroke="#12306e" strokeWidth="7" strokeLinecap="round" />
      <circle cx="200" cy="122" r="17" fill={gold} /><path d="M193 111l16 11-16 11z" fill="#071633" />
      <path d="M84 182h232l-16-22H100z" fill="#16306e" stroke="#d9b64a" strokeWidth="2" />
      <circle cx="84" cy="66" r="24" fill={gold} /><text x="84" y="76" textAnchor="middle" fontSize="26" fontWeight="800" fill="#071633">F</text>
      <circle cx="322" cy="96" r="19" fill="#f0d98c" /><text x="322" y="104" textAnchor="middle" fontSize="20" fontWeight="800" fill="#071633">F</text>
      <path d="M316 150l10 26 8-14 16 8-22-28z" fill="#b03a3a" />
      <circle cx="316" cy="140" r="17" fill={gold} /><path d="M308 140l6 6 11-12" fill="none" stroke="#071633" strokeWidth="4" strokeLinecap="round" />
    </>);
    default: return (<> {/* capcut : montage vidéo */}
      <G id={id} a="#132e6b" b="#040b24" />{common}
      <rect x="70" y="30" width="260" height="104" rx="16" fill="#0a1c44" stroke="#d9b64a" strokeWidth="2.5" />
      <rect x="86" y="46" width="150" height="72" rx="10" fill="#1d3d85" />
      <circle cx="206" cy="66" r="11" fill="#f0d98c" />
      <path d="M86 118 L132 82 L168 104 L196 88 L236 118Z" fill="#081633" />
      <circle cx="161" cy="82" r="21" fill={gold} /><path d="M154 70l18 12-18 12z" fill="#071633" />
      {[0,1,2].map(i=><rect key={i} x="252" y={48+i*26} width="62" height="18" rx="5" fill={i===1?gold:"#2a4d9e"} />)}
      <rect x="70" y="150" width="260" height="44" rx="10" fill="#081633" stroke="#35549c" />
      {[0,1,2,3].map(i=><rect key={i} x={82+i*62} y="160" width="52" height="24" rx="5" fill={i===1?"#e0526e":"#2a4d9e"} />)}
      <path d="M196 144v56" stroke="#f0d98c" strokeWidth="4" />
      <circle cx="196" cy="144" r="7" fill="#f0d98c" />
      <g stroke="#f0d98c" strokeWidth="5" fill="none" strokeLinecap="round">
        <circle cx="52" cy="158" r="10" /><circle cx="52" cy="186" r="10" />
        <path d="M60 164 L96 190M60 180 L96 154" /></g>
    </>);
  }
}

export function CourseVisual({ slug, titre }: { slug: string; titre: string }) {
  return (
    <svg className="course-visual" viewBox="0 0 400 220" role="img"
      aria-label={`Visuel de la formation ${titre}`} preserveAspectRatio="xMidYMid slice">
      <Scene slug={slug} />
    </svg>
  );
}

export const COURSE_DETAILS: Record<string, { desc: string; points: string[]; tag: string }> = {
  "marketing-digital": { tag: "Attirer des clients",
    desc: "Construisez une présence qui vend : positionnement, contenus, publicité et suivi des résultats, pas à pas.",
    points: ["Stratégie et ciblage clients", "Contenus qui convertissent", "Mesurer et améliorer"] },
  "maitrise-ia": { tag: "Productivité x10",
    desc: "Dominez les outils d'intelligence artificielle au quotidien : prompts efficaces, automatisation et gain de temps réel.",
    points: ["Prompts professionnels", "Automatiser ses tâches", "Outils IA essentiels"] },
  "videos-ia": { tag: "Vidéo sans caméra",
    desc: "Créez des vidéos captivantes avec l'IA, de l'idée au montage final, prêtes à publier sur vos réseaux.",
    points: ["Scénarios et voix IA", "Images animées", "Formats TikTok et Reels"] },
  "affiches-ia": { tag: "Visuels pro",
    desc: "Des affiches et visuels publicitaires professionnels en quelques clics, même sans être graphiste.",
    points: ["Design assisté par IA", "Affiches qui attirent l'œil", "Prêt pour vos ventes"] },
  "pinduoduo": { tag: "Importer malin",
    desc: "Commandez en Chine avec Pinduoduo : trouver les bons produits, payer en sécurité et recevoir au Togo sans erreurs.",
    points: ["Compte et recherche produits", "Paiement sécurisé", "Livraison jusqu'au Togo"] },
  "1688": { tag: "Prix d'usine",
    desc: "Achetez directement auprès des fournisseurs chinois sur 1688 et négociez comme un professionnel de l'import.",
    points: ["Trouver les fournisseurs", "Négocier les prix", "Éviter les arnaques"] },
  "facebook-instagram": { tag: "Vendre sur Meta",
    desc: "Transformez Facebook et Instagram en machine à clients : pages, contenus, publicités et messages qui vendent.",
    points: ["Pages professionnelles", "Publicités ciblées", "Vendre en messages"] },
  "tiktok": { tag: "Percer sur TikTok",
    desc: "Créez des vidéos courtes qui accrochent, grandissez votre audience et transformez vos vues en revenus.",
    points: ["Hooks et formats viraux", "Régularité et algorithme", "Monétiser son audience"] },
  "vente-formations": { tag: "Votre savoir = revenu",
    desc: "Créez votre propre formation en ligne et vendez-la : offre, prix, page de vente et premiers clients.",
    points: ["Structurer son offre", "Fixer son prix", "Vendre et livrer en ligne"] },
  "capcut": { tag: "Montage pro",
    desc: "Montez des vidéos propres et dynamiques sur téléphone : coupes, textes, effets, sons et exports nets.",
    points: ["Montage pas à pas", "Effets et transitions", "Exports haute qualité"] },
};

// Catégories du catalogue (charte : catégories latérales). Une formation
// ajoutée par l'administration sans catégorie connue tombe honnêtement
// dans « Autres formations », jamais dans une catégorie inventée.
export const DOMAINES: Record<string, string> = {
  "marketing-digital": "Marketing digital",
  "maitrise-ia": "Intelligence artificielle",
  "videos-ia": "Création de vidéos avec l'IA",
  "affiches-ia": "Création d'affiches et de visuels avec l'IA",
  "pinduoduo": "Importation et commandes en Chine",
  "1688": "Importation et commandes en Chine",
  "facebook-instagram": "Réseaux sociaux",
  "tiktok": "Réseaux sociaux",
  "vente-formations": "Vente de formations en ligne",
  "capcut": "Outils numériques et productivité",
};
export const domaineDe = (slug: string) => DOMAINES[slug] ?? "Autres formations";

// Titres complets exacts de l'artefact approuvé / de la base : si la
// base renvoie un titre raccourci (« Vidéos IA »), l'affichage montre
// toujours le titre complet. Une formation ajoutée par
// l'administration garde son propre titre, jamais renommée.
export const TITRES_COMPLETS: Record<string, string> = {
  "marketing-digital": "Marketing digital complet",
  "maitrise-ia": "Maîtrise de l'IA",
  "videos-ia": "Création de vidéos avec l'IA",
  "affiches-ia": "Création d'affiches avec l'IA",
  "pinduoduo": "Pinduoduo",
  "1688": "1688",
  "facebook-instagram": "Facebook et Instagram",
  "tiktok": "TikTok",
  "vente-formations": "Vente de formations en ligne",
  "capcut": "CapCut",
};
export const titreComplet = (slug: string, titre: string) =>
  TITRES_COMPLETS[slug] ?? titre;
