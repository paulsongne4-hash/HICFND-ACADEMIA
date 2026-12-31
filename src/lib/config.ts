export const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "paulsongne4@gmail.com";
// Signification officielle donnée par le fondateur (2026-12-31).
export const HICFND_SIGNIFICATION =
  "Haute Institut de Commerce, de Formation Numérique et Digital";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "";

export const PACKS = [
  { slug: "pack-essentiel", nom: "Pack essentiel", prix: 60000, vip: false },
  { slug: "pack-integral", nom: "Pack intégral", prix: 150000, vip: true },
] as const;

export const FORMATIONS = [
  { slug: "marketing-digital", titre: "Marketing digital complet", prixNormal: 25000, prixPromo: 20000 },
  { slug: "maitrise-ia", titre: "Maîtrise de l'IA", prixNormal: 20000, prixPromo: 15000 },
  { slug: "videos-ia", titre: "Création de vidéos avec l'IA", prixNormal: 20000, prixPromo: 15000 },
  { slug: "affiches-ia", titre: "Création d'affiches avec l'IA", prixNormal: 15000, prixPromo: 10000 },
  { slug: "pinduoduo", titre: "Pinduoduo", prixNormal: 15000, prixPromo: 7500 },
  { slug: "1688", titre: "1688", prixNormal: 15000, prixPromo: 7500 },
  { slug: "facebook-instagram", titre: "Facebook et Instagram", prixNormal: 15000, prixPromo: 7500 },
  { slug: "tiktok", titre: "TikTok", prixNormal: 15000, prixPromo: 7500 },
  { slug: "vente-formations", titre: "Vente de formations en ligne", prixNormal: 15000, prixPromo: 8000 },
  { slug: "capcut", titre: "CapCut", prixNormal: null, prixPromo: 10000 },
] as const;
