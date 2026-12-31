import type { MetadataRoute } from "next";

// Application mobile installable (PWA) HICFND ACADEMIA.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HICFND ACADEMIA",
    short_name: "HICFND",
    description:
      "HICFND : Haute Institut de Commerce, de Formation Numérique et Digital. Formations, salles, chat universel et séances live.",
    id: "/",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#071633",
    theme_color: "#071633",
    lang: "fr",
    dir: "ltr",
    categories: ["education", "business"],
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      {
        name: "Formations",
        short_name: "Formations",
        description: "Découvrir les formations HICFND ACADEMIA",
        url: "/formations",
        icons: [{ src: "/icons/192", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Chat universel",
        short_name: "Chat",
        description: "Discuter avec tous les élèves",
        url: "/chat",
        icons: [{ src: "/icons/192", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Séances live",
        short_name: "Live",
        description: "Rejoindre les séances live sur le site",
        url: "/mon-espace?vue=seances-live",
        icons: [{ src: "/icons/192", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
