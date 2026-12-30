"use client";
import { useEffect } from "react";

// Motion design léger : révélations au scroll + parallaxe douce du hero.
// Aucune librairie, respect de prefers-reduced-motion.
export function Motion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = document.querySelectorAll(
      ".card:not(.course), .pack, .step, .adv, .faq-item, .counter, .cert-box, h2.title, .kicker, .sub"
    );
    els.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));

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
    return () => { io.disconnect(); hero?.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
