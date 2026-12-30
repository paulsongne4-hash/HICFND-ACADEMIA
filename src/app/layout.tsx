import type { ReactNode } from "react";
export const metadata = { title: "HICFND ACADEMIA", description: "Apprendre, évoluer et construire son avenir." };
export default function RootLayout({ children }: { children: ReactNode }) {
  return (<html lang="fr"><body style={{ margin: 0, fontFamily: "Georgia, serif", background: "#fffdf6", color: "#0a1633" }}>{children}</body></html>);
}
