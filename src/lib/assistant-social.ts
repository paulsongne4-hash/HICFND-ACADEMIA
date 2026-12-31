// Conversation sociale de l'assistant IA HICFND ACADEMIA.
// Salutations, politesses et encouragements : réponses libres et aimables.
// Les faits restent traités par la base de connaissances officielle.

const AIDE =
  "Je peux vous aider sur nos formations, l'inscription, les packs et les paiements, Pinduoduo et 1688, ou vos cours. Que souhaitez-vous savoir ?";

function normaliser(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, " ").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
}

const FAITS = /\b(prix|tarif|coute|formation|formations|pack|inscription|inscrire|compte|paiement|payer|remboursement|certificat|pinduoduo|1688|fournisseur|transitaire|transport|livraison|salle|chat|cours|direct|live|capcut|marketing|tiktok|facebook|instagram|vente|conditions|confidentialite|horaire|date|adresse|telephone|contact)\b/;

export type ReponseSociale = { texte: string; pure: boolean };

export function reponseSociale(question: string): ReponseSociale | null {
  const q = normaliser(question);
  if (!q) return null;
  const pure = !FAITS.test(q);
  const R = (texte: string): ReponseSociale => ({ texte, pure });

  if (/\b(au revoir|a bientot|a plus|bonne journee|bonne soiree|bonne nuit|a demain|bye|ciao)\b/.test(q))
    return R("Au revoir, et merci de votre visite ! Toute l'équipe HICFND ACADEMIA vous souhaite une excellente continuation. Revenez quand vous voulez, je serai là pour vous aider. À très bientôt !");
  if (/\b(merci|thanks|thank you|je vous remercie|merci beaucoup|grand merci)\b/.test(q))
    return R(`Avec grand plaisir, c'est un honneur de vous aider ! ${AIDE}`);
  if (/\b(qui es tu|qui etes vous|presente toi|presentez vous|ton nom|votre nom|tu es qui|vous etes qui)\b/.test(q))
    return R(`Je suis l'assistant IA de HICFND ACADEMIA — Haute Institut de Commerce, de Formation Numérique et Digital. Je suis là pour vous accueillir, vous orienter et répondre à vos questions à partir de notre base de connaissances officielle. ${AIDE}`);
  if (/\b(tu peux m aider|vous pouvez m aider|peux tu m aider|pouvez vous m aider|j ai besoin d aide|aide moi|aidez moi|que peux tu faire|que savez vous faire)\b/.test(q))
    return R(`Bien sûr, avec plaisir ! ${AIDE}`);
  if (/\b(comment tu vas|comment allez vous|comment vas tu|ca va|comment ca va|tu vas bien|vous allez bien|la forme|quoi de neuf)\b/.test(q))
    return R(`Je vais très bien, merci beaucoup de demander ! Et vous, comment allez-vous ? J'espère que votre journée se passe bien. ${AIDE}`);
  if (/\b(bonjour|bonsoir|salut|coucou|hello|hi|hey|salam|bon matin|bonne arrivee|bienvenue)\b/.test(q))
    return R(`Bonjour et bienvenue à HICFND ACADEMIA ! Ravi de vous accueillir. ${AIDE}`);
  if (/\b(bravo|felicitations|super|genial|excellent|magnifique|parfait|c est bien|tres bien|bon travail)\b/.test(q))
    return R(`Merci beaucoup, vos encouragements nous font très plaisir ! Toute l'équipe travaille pour vous offrir le meilleur. ${AIDE}`);
  if (/\b(desole|pardon|excusez moi|excuse moi)\b/.test(q))
    return R(`Ne vous inquiétez pas, il n'y a aucun souci ! ${AIDE}`);
  if (/^(ok|d accord|entendu|compris|parfait|oui|non|bien|tres bien|super)$/.test(q))
    return R(`Parfait ! ${AIDE}`);
  if (/\b(je suis fatigue|je suis decourage|c est difficile|j abandonne|je n y arrive pas)\b/.test(q))
    return R("Courage, vous n'êtes pas seul : chaque grand parcours commence par un premier pas, et toute l'équipe HICFND ACADEMIA est là pour vous accompagner. Prenez le temps qu'il vous faut, posez-moi vos questions une à une, nous avancerons ensemble.");
  if (/\b(bonne chance|bon courage|bonne continuation)\b/.test(q))
    return R("Merci infiniment pour vos bons vœux ! Nous vous souhaitons également beaucoup de réussite dans vos projets. HICFND ACADEMIA est à vos côtés.");
  return null;
}

export const MESSAGE_HORS_BASE =
  "Merci pour votre question ! Sur ce point précis, je n'ai pas l'information dans notre base de connaissances officielle, et je préfère ne rien inventer. L'administration pourra vous répondre directement dans la discussion de votre salle ou le chat de l'académie. En attendant, je peux vous aider sur nos formations, l'inscription, les packs et les paiements, ou Pinduoduo et 1688.";
