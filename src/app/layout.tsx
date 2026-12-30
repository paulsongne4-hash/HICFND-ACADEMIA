import type { ReactNode } from "react";
import "./globals.css";
import { LOGO_ACADEMIA } from "@/lib/logos";

export const metadata = {
  icons: { icon: LOGO_ACADEMIA, apple: LOGO_ACADEMIA },
  title: "HICFND ACADEMIA — Apprendre, évoluer, construire son avenir",
  description: "Académie de formation dédiée aux compétences numériques, à l'intelligence artificielle, au marketing digital et aux opportunités du monde connecté.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
