import type { ReactNode } from "react";
import "./globals.css";
import { LOGO_ACADEMIA } from "@/lib/logos";
import { Cinzel, Manrope } from "next/font/google";

// Typographie premium des maquettes : Cinzel (capitales classiques,
// prolonge logo/lauriers/colonnes) + Manrope (interface lisible).
const cinzel = Cinzel({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-cinzel", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-manrope", display: "swap" });

export const metadata = {
  icons: { icon: LOGO_ACADEMIA, apple: LOGO_ACADEMIA },
  title: "HICFND ACADEMIA — Apprendre, évoluer, construire son avenir",
  description: "HICFND : Haute Institut de Commerce, de Formation Numérique et Digital. Académie de formation dédiée aux compétences numériques, à l'intelligence artificielle, au marketing digital et aux opportunités du monde connecté.",
};


export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" data-theme="light" className={`${cinzel.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
