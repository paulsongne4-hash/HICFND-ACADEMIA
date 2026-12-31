import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import InstallApp from "@/components/install-app";
import { AppBottomNav } from "@/components/app-bottom-nav";
import { Cinzel, Manrope } from "next/font/google";

// Typographie premium des maquettes : Cinzel (capitales classiques,
// prolonge logo/lauriers/colonnes) + Manrope (interface lisible).
const cinzel = Cinzel({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-cinzel", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  applicationName: "HICFND ACADEMIA",
  appleWebApp: { capable: true, title: "HICFND", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/192", apple: "/icons/180" },
  title: "HICFND ACADEMIA — Apprendre, évoluer, construire son avenir",
  description: "HICFND : Haute Institut de Commerce, de Formation Numérique et Digital. Académie de formation dédiée aux compétences numériques, à l'intelligence artificielle, au marketing digital et aux opportunités du monde connecté.",
};

export const viewport: Viewport = {
  themeColor: "#071633",
  width: "device-width",
  initialScale: 1,
};


export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${cinzel.variable} ${manrope.variable}`}>
      <body>
        {children}
        {/* Barre du bas 6 onglets : mode application uniquement
            (standalone/TWA/Capacitor), jamais sur le site web. */}
        <AppBottomNav />
        <InstallApp />
      </body>
    </html>
  );
}
