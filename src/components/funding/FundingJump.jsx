"use client";

import { useEffect, useRef, useState } from "react";

const sections = [
  ["lending-paths", "Lending paths"],
  ["loan-checklist", "Checklist"],
  ["transaction-types", "Transaction supplements"],
  ["funding-templates", "Free templates"],
  ["funding-questions", "Common questions"],
];

export default function FundingJump() {
  const [active, setActive] = useState("");
  const rail = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        setActive((current) => isIntersecting ? target.id : current === target.id ? "" : current);
      }
    }, { rootMargin: "-20% 0px -70% 0px" });
    for (const [id] of sections) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const link = rail.current?.querySelector("[aria-current]");
    if (!link) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.current.scrollTo({ left: link.offsetLeft - 16, behavior: reduce ? "auto" : "smooth" });
  }, [active]);

  return (
    <nav className="funding-jump" aria-label="Funding guide sections">
      <div className="pd-wrap" ref={rail}>
        {sections.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>{label}</a>
        ))}
      </div>
    </nav>
  );
}
