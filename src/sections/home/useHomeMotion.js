import { useEffect } from "react";

// Homepage motion: header shadow on scroll, sections rising in as they enter the screen,
// the spec numbers counting up, the dashed line drawing through the steps, and the plan
// cards' pointer glow. Everything is skipped for people who prefer reduced motion.
const REVEAL =
  "section:not(#hero) h2, section:not(#hero) h2 + p, .home-lift, #plans article, #scooter figure, section article, section ol > li, section blockquote, #faq summary";

const countUp = (el) => {
  const to = Number(el.dataset.count);
  const suf = el.dataset.suf || "";
  let t0 = null;
  const tick = (ts) => {
    if (t0 === null) t0 = ts;
    const p = Math.min(1, (ts - t0) / 1100);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

export const useHomeMotion = (rootRef) => {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const cleanups = [];

    const nav = root.querySelector("nav");
    const onScroll = () => nav?.classList.toggle("home-nav-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    cleanups.push(() => window.removeEventListener("scroll", onScroll));

    // Plan cards: a soft accent glow follows the pointer; a tap keeps the card lit.
    root.querySelectorAll(".home-plan").forEach((card) => {
      const move = (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      };
      const down = () => root.querySelectorAll(".home-plan").forEach((o) => o.classList.toggle("is-active", o === card));
      card.addEventListener("mousemove", move);
      card.addEventListener("pointerdown", down);
      cleanups.push(() => {
        card.removeEventListener("mousemove", move);
        card.removeEventListener("pointerdown", down);
      });
    });

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return () => cleanups.forEach((f) => f());

    document.documentElement.classList.add("home-anim");
    const els = [...new Set(root.querySelectorAll(REVEAL))].filter((e) => !e.closest("#hero"));
    els.forEach((e) => {
      const i = e.parentElement ? [...e.parentElement.children].indexOf(e) : 0;
      e.style.setProperty("--d", `${Math.min(i, 5) * 90}ms`);
      e.classList.add("home-r");
    });
    const counters = [...root.querySelectorAll("#scooter [data-count]")];
    counters.forEach((n) => {
      n.textContent = `0${n.dataset.suf || ""}`;
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((x) => {
          if (!x.isIntersecting) return;
          const e = x.target;
          io.unobserve(e);
          if (e.tagName === "OL") {
            e.classList.add("home-line-in");
            return;
          }
          if (e.dataset.count) {
            countUp(e);
            return;
          }
          e.classList.add("is-in");
          setTimeout(() => {
            e.classList.remove("home-r", "is-in");
            e.style.removeProperty("--d");
          }, 1300);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((e) => io.observe(e));
    counters.forEach((n) => io.observe(n));
    const steps = root.querySelector(".home-steps ol");
    if (steps) io.observe(steps);

    return () => {
      io.disconnect();
      document.documentElement.classList.remove("home-anim");
      cleanups.forEach((f) => f());
    };
  }, [rootRef]);
};
