"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { primaryCta, proposalHref } from "@/lib/siteContent";

const links = [
  ["/#areas", "Planning areas"],
  ["/#method", "How it works"],
  ["/#fees", "Fees"],
  ["/funding-readiness", "Funding"],
  ["/about", "About"],
];

export default function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className="pd-header" data-open={open || undefined}>
      <div className="pd-wrap pd-header-row">
        <Link className="pd-brand" href="/" aria-label="Amerind Nation home" onClick={() => setOpen(false)}>
          <Image src="/Logo.png" alt="Amerind Nation" width={156} height={47} priority />
        </Link>
        <nav className="pd-nav" id="pd-main-nav" aria-label="Main navigation" onClick={() => setOpen(false)}>
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <Link className="pd-button pd-nav-cta" href={proposalHref} onClick={() => setOpen(false)}>
          {primaryCta} <span aria-hidden="true">→</span>
        </Link>
        <button
          className="pd-menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="pd-main-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="pd-visually-hidden">{open ? "Close menu" : "Menu"}</span>
        </button>
      </div>
    </header>
  );
}
