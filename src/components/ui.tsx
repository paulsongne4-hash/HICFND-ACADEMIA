import type { ReactNode } from "react";

export function Header() {
  return (
    <header className="site">
      <div className="header-in">
        <a className="brand" href="/">
          <span className="crest">🎓</span>
          <span><b>HICFND</b><span>ACADEMIA</span></span>
        </a>
        <nav className="main">
          <a href="/">Accueil</a><a href="/formations">Formations</a>
          <a href="/#formules">Programmes</a><a href="/#academie">Académie</a>
          <a href="/#parcours">Comment ça marche</a><a href="/#contact">Contact</a>
        </nav>
        <div className="header-actions">
          <a href="/connexion">Se connecter</a>
          <a className="btn btn-navy" href="/inscription">Rejoindre l&apos;académie</a>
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
          <div>
            <a className="brand" href="/"><span className="crest">🎓</span>
              <span><b>HICFND</b><span>ACADEMIA</span></span></a>
            <p className="note">Apprendre, évoluer et construire son avenir.</p>
          </div>
          <div><h4>Formations</h4><a href="/formations">Toutes les formations</a><a href="/#formules">Nos formules</a></div>
          <div><h4>Académie</h4><a href="/#academie">Notre académie</a><a href="/#parcours">Comment ça marche</a></div>
          <div><h4>Espace membre</h4><a href="/inscription">S&apos;inscrire</a><a href="/connexion">Se connecter</a><a href="/mon-espace">Mon espace</a></div>
        </div>
        <p className="copy">© HICFND ACADEMIA — Apprendre • Évoluer • Construire son avenir</p>
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (<><Header />{children}<Footer /></>);
}

export function SimplePage({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  return (
    <Shell>
      <main className="page">
        <p className="kicker" style={{ textAlign: "left" }}>HICFND ACADEMIA</p>
        <h1>{title}</h1>
        <p className="note">{lead}</p>
        {children}
      </main>
    </Shell>
  );
}
