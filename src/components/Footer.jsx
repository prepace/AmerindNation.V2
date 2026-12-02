import Link from "next/link";

export default function Footer() {
  return (
    <footer className="pd-footer" id="about">
      <div className="pd-wrap pd-footer-main">
        <div className="pd-footer-contacts">
          <h2>Amerind Nation</h2>
          <p>Native-owned planning for public and private organizations.</p>
          <p>Jennifer Schlosberg, Founder and CEO</p>
          <a href="mailto:jenni@amerindnation.com">jenni@amerindnation.com</a>
          <p>Pace Ellsworth, Chief Information Officer</p>
          <a href="mailto:pace@amerindnation.com">pace@amerindnation.com</a>
        </div>
        <nav aria-label="Services and company">
          <h3>Services and company</h3>
          <ul>
            <li><Link href="/funding-readiness">Funding Planning &amp; Loan Preparation</Link></li>
            <li><Link href="/resources/funding-templates">Free funding templates</Link></li>
            <li><Link href="/sovereignty-plans">Tribal Sovereignty Plans</Link></li>
            <li><Link href="/funding-and-delivery">Funding and infrastructure delivery</Link></li>
            <li><Link href="/services">Services</Link></li>
            <li><Link href="/sectors">Sectors</Link></li>
            <li><Link href="/sage">Sage</Link></li>
            <li><Link href="/about">About Amerind Nation</Link></li>
            <li><Link href="/partners">Partners</Link></li>
          </ul>
        </nav>
        <nav aria-label="Projects and programs">
          <h3>Projects and programs</h3>
          <ul>
            <li><Link href="/portfolio">Portfolio</Link></li>
            <li><Link href="/programs/ev-charging">EV charging programs</Link></li>
            <li><Link href="/yakama-ev">Tribal EV charging case study</Link></li>
            <li><Link href="/itc-water">Water infrastructure case study</Link></li>
          </ul>
        </nav>
      </div>
      <div className="pd-wrap pd-footer-bottom">
        <span>© Amerind Nation LLC</span>
        <div>
          <Link href="/contact">Contact</Link>
          <Link href="/dashboard">Client login</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
