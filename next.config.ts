import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Accueil jamais servi depuis un cache navigateur/CDN périmé : le
  // hero approuvé (boutons, image campus) doit apparaître tout de
  // suite après chaque déploiement. Les assets hashés et l'image
  // campus gardent leur cache long.
  async headers() {
    return [
      {
        source: "/",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-cache, no-store, max-age=0, must-revalidate",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
