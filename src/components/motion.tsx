"use client";
import { useEffect } from "react";

// Motion design léger : révélations au scroll + parallaxe douce du hero.
// Aucune librairie, respect de prefers-reduced-motion.
export function Motion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = document.querySelectorAll(
      ".card:not(.course), .pack, .step, .adv, .faq-item, .counter, .cert-box, h2.title, .kicker, .sub, .mission-nums > div, .cta-in > *, .proof-row"
    );
    els.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { threshold: 0.04, rootMargin: "0px 0px 90px 0px" }
    );
    els.forEach((el) => io.observe(el));
    // Filet de sécurité : aucun contenu ne reste pâle si l'observateur
    // est retardé (téléphone lent, saut d'ancre direct).
    const filet = window.setTimeout(
      () => els.forEach((el) => el.classList.add("in")), 2800);

    // Compteurs animés sur les chiffres réels uniquement (data-count).
    const counters = document.querySelectorAll<HTMLElement>("[data-count]");
    const cio = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      const el = e.target as HTMLElement;
      const cible = Number(el.dataset.count || "0");
      const debut = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - debut) / 1100);
        el.textContent = String(Math.round(cible * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }), { threshold: 0.4 });
    counters.forEach((el) => cio.observe(el));

    const art = document.querySelector<HTMLElement>(".hero-art");
    const hero = document.querySelector<HTMLElement>(".hero");
    let raf = 0;
    const onMove = (ev: PointerEvent) => {
      if (!art || !hero) return;
      const r = hero.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width - 0.5;
      const y = (ev.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        art.style.setProperty("--px", x.toFixed(3));
        art.style.setProperty("--py", y.toFixed(3));
      });
    };
    hero?.addEventListener("pointermove", onMove, { passive: true });
    return () => { io.disconnect(); cio.disconnect(); window.clearTimeout(filet); hero?.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
