"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const base = "/sovereignty-plans";
export default function SectionNav() {
  const pathname = usePathname();
  return <nav className="sp-nav" aria-label="Tribal Sovereignty Plans">
    {[["Overview", base], ["The Twelve Areas", `${base}#areas`], ["How It Works", `${base}/how-it-works`], ["Pricing", `${base}/pricing`], ["Build Your Proposal", `${base}/request`]].map(([label, href]) =>
      <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
    )}
  </nav>;
}
