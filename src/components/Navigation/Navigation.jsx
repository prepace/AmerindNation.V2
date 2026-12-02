import Image from "next/image";
import Link from "next/link";
import { primaryCta, proposalHref } from "@/lib/siteContent";

export default function Navigation() {
  return (
    <header className="pd-header">
      <div className="pd-wrap pd-header-row">
        <Link className="pd-brand" href="/" aria-label="Amerind Nation home">
          <Image src="/Logo.png" alt="Amerind Nation" width={156} height={47} priority />
        </Link>
        <nav className="pd-nav" aria-label="Main navigation">
          <Link href="/#areas">Planning areas</Link>
          <Link href="/#method">How it works</Link>
          <Link href="/#fees">Fees</Link>
          <Link href="/funding-readiness">Funding</Link>
          <Link href="/about">About</Link>
        </nav>
        <Link className="pd-button pd-nav-cta" href={proposalHref}>
          {primaryCta} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </header>
  );
}
