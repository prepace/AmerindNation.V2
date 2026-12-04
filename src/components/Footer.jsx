import Link from "next/link";

export default function Footer() {
  return (
    <footer className="pd-footer" id="about">
      <div className="pd-wrap pd-footer-main">
        <div className="pd-footer-contacts">
          <h2>Amerind Nation</h2>
          <p>Native-owned planning and funding for governments and business owners.</p>
          <Link className="pd-text-link" href="/contact#booking">Book a conversation <span aria-hidden="true">→</span></Link>
        </div>
        <nav aria-label="Who we work with">
          <h3>Who we work with</h3>
          <ul>
            <li><Link href="/sovereignty-plans">Tribal Sovereignty Plans</Link></li>
            <li><Link href="/sage">Amerind Sage, for business owners</Link></li>
          </ul>
        </nav>
        <nav aria-label="Company">
          <h3>Company</h3>
          <ul>
            <li><Link href="/#work">Our work</Link></li>
            <li><Link href="/partners">Partners</Link></li>
            <li><Link href="/about">About</Link></li>
          </ul>
        </nav>
      </div>
      <div className="pd-wrap pd-footer-bottom">
        <span>© Amerind Nation LLC</span>
        <div>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
