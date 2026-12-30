import type { ReactNode } from "react";
import { AssistantFloat } from "@/components/assistant-float";

const PATHS: Record<string, string> = {
  megaphone: "M3 11v3l4 1 2 5h2l-2-5 9 4V5L7 9H3z M18 8a4 4 0 0 1 0 8",
  cpu: "M7 7h10v10H7z M10 10h4v4h-4z M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3",
  video: "M3 6h13v12H3z M16 10l5-3v10l-5-3 M8 9l4 3-4 3z",
  image: "M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6 M8.5 9.5h.01",
  cart: "M3 4h2l2.5 12h10L20 8H7 M9 20h.01M17 20h.01",
  box: "M12 3l8 4v10l-8 4-8-4V7z M4 7l8 4 8-4 M12 11v10",
  share: "M7 12a3 3 0 1 0 0 .01M17 5a3 3 0 1 0 0 .01M17 19a3 3 0 1 0 0 .01M9.5 10.5l5-4M9.5 13.5l5 4",
  pen: "M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z M14.5 6.5l3 3",
  grad: "M2 9l10-5 10 5-10 5z M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5 M22 9v5",
  tools: "M14 7a4 4 0 0 1 5.6-3.6L16 7l1 3 3.6-3.6A4 4 0 0 1 17 12l-8.5 8.5a2.1 2.1 0 0 1-3-3L14 9z",
  laptop: "M5 5h14v10H5z M3 19h18l-1.5-3h-15z",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M3 20c0-3.3 2.7-5 6-5s6 1.7 6 5 M16 4.5a3.5 3.5 0 0 1 0 6.5M18.5 15.4c1.6.7 2.5 2.2 2.5 4.6",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3.5 2",
  chat: "M4 5h16v11H9l-5 4z M8 9h8M8 12.5h5",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M8.5 14L7 21l5-2.5L17 21l-1.5-7",
  book: "M5 4h13a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5z M5 4v16 M9 8h6",
  plus: "M12 5v14M5 12h14",
  play: "M8 5v14l11-7z",
  shield: "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z M9 12l2 2 4-4",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z",
  layers: "M12 3l9 5-9 5-9-5z M3 13l9 5 9-5",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
};

export function Icon({ name, size = 26 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name] ?? PATHS.book} />
    </svg>
  );
}

export function Crest({ size = 52 }: { size?: number }) {
  return (
    <span className="crest" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 48 48" width={size * 0.82} height={size * 0.82} fill="none">
        <path d="M24 4l13 4v11c0 9-5.5 15.5-13 19C16.5 34.5 11 28 11 19V8z" fill="#0a1c44" stroke="#c9a227" strokeWidth="1.6" />
        <path d="M15 30c3-1.6 6-1.6 9 .4 3-2 6-2 9-.4V19c-3-1.6-6-1.6-9 .4-3-2-6-2-9-.4z" fill="#f7efdb" stroke="#c9a227" strokeWidth="1.2" />
        <path d="M24 19.4V30.4" stroke="#c9a227" strokeWidth="1.2" />
        <path d="M13 13l11-4.5L35 13l-11 4.5z" fill="#12245c" stroke="#e6c65c" strokeWidth="1.2" />
        <path d="M35 13v6" stroke="#e6c65c" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="35" cy="20.5" r="1.6" fill="#e6c65c" />
      </svg>
    </span>
  );
}

export function Brand() {
  return (
    <a className="brand" href="/">
      <Crest />
      <span className="brand-txt"><b>HICFND</b><span>ACADEMIA</span></span>
    </a>
  );
}

export function Header() {
  return (
    <header className="site">
      <div className="header-in">
        <Brand />
        <nav className="main">
          <a href="/">Accueil</a><a href="/formations">Formations</a>
          <a href="/#formules">Programmes</a><a href="/#academie">Académie</a>
          <a href="/#parcours">Comment ça marche</a><a href="/#contact">Contact</a>
        </nav>
        <div className="header-actions">
          <a className="login-link" href="/connexion">Se connecter</a>
          <a className="btn btn-navy btn-sm" href="/inscription">Rejoindre l&apos;académie</a>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site" id="contact">
      <div className="wrap">
        <div className="foot">
          <div className="foot-brand">
            <Brand />
            <p>HICFND ACADEMIA est une institution de formation numérique qui accompagne
              les apprenants vers la maîtrise des compétences du futur.</p>
            <p className="slogan">Apprendre • Évoluer • Construire son avenir</p>
          </div>
          <div><h4>Liens rapides</h4>
            <a href="/">Accueil</a><a href="/formations">Formations</a>
            <a href="/#formules">Programmes</a><a href="/#parcours">Comment ça marche</a>
            <a href="/#academie">Notre académie</a></div>
          <div><h4>Formations populaires</h4>
            <a href="/formations">Marketing digital</a><a href="/formations">Maîtrise de l&apos;IA</a>
            <a href="/formations">Création de vidéos IA</a><a href="/formations">E-commerce &amp; Import</a>
            <a href="/formations">Réseaux sociaux</a></div>
          <div><h4>Ressources</h4>
            <a href="/#parcours">Comment ça marche</a><a href="/mon-espace">Mon espace</a>
            <a href="/chat">Chat des membres</a><a href="/inscription">S&apos;inscrire</a>
            <a href="/connexion">Se connecter</a></div>
          <div><h4>Contact</h4>
            <p>Les coordonnées officielles de l&apos;académie seront publiées ici par
              l&apos;administration.</p>
            <p>Lomé, Togo</p></div>
        </div>
        <p className="copy">© HICFND ACADEMIA — Apprendre • Évoluer • Construire son avenir</p>
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (<><Header />{children}<Footer /><AssistantFloat /></>);
}

export function PageHero({ kicker, title, lead }: { kicker: string; title: string; lead: string }) {
  return (
    <section className="page-hero">
      <div className="wrap page-hero-in">
        <div>
          <p className="kicker left">{kicker}</p>
          <h1>{title}</h1>
          <p className="lead">{lead}</p>
        </div>
        <div className="page-hero-crest" aria-hidden="true"><Crest size={110} /></div>
      </div>
    </section>
  );
}

export function SimplePage({ title, lead, children, kicker = "HICFND ACADEMIA" }:
  { title: string; lead: string; children?: ReactNode; kicker?: string }) {
  return (
    <Shell>
      <PageHero kicker={kicker} title={title} lead={lead} />
      <main className="page">{children}</main>
    </Shell>
  );
}
