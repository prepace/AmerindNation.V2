import Link from "next/link";
import { primaryCta, primaryHref } from "@/lib/siteContent";
import "@/components/funding/funding.css";
import "@/components/pages.css";

export const metadata = {
  title: "Yakamart WAEVCP2 EV Charging Award",
  description: "A $900,000 Washington Electric Vehicle Charging Program Round 2 award for six DC fast charging ports at Yakamart.",
  alternates: { canonical: "/yakama-ev" },
};

const stats = [
  ["$900,000", "Awarded"],
  ["6", "Level 3 DC fast charging ports"],
  ["180 kW", "Per port, minimum 150 kW"],
  ["Early 2027", "Installation and activation"],
];

const facts = [
  ["Program", "Washington Electric Vehicle Charging Program Round 2"],
  ["Grantee of record", "Yakamart, Inc., an enterprise of the Confederated Tribes and Bands of the Yakama Nation"],
  ["Location", "111 Fort Road, Toppenish, Washington, Yakima County"],
  ["Project", "Six public Level 3 DC fast charging ports"],
  ["Power", "180 kW per port, minimum 150 kW"],
  ["Operations", "97% uptime commitment and 5-year minimum operating period"],
  ["Timeline", "Application submitted December 2025; award contract signed April 2026; installation and activation in early 2027"],
];

export default function YakamaEv() {
  return (
    <div className="funding-page">
      <section className="funding-hero cs-hero">
        <div className="pd-wrap funding-hero-inner">
          <p className="pd-label">Case study · Awarded, contract signed</p>
          <h1>Yakamart WAEVCP2 EV Charging Award</h1>
          <p className="funding-lede">Six DC fast charging ports for a Yakama Nation enterprise, structured as a public charging project with Amerind Nation LLC / 7 Generations serving as Tribal Representative and prime implementer.</p>
          <dl className="cs-stats">
            {stats.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="funding-section" aria-labelledby="yakama-path-title">
        <div className="pd-wrap cs-split">
          <div>
            <h2 id="yakama-path-title">From sourced opportunity to negotiated award</h2>
            <p>Amerind Nation sourced and wrote the application, negotiated the award, and is positioned to deliver the project end-to-end from design through commissioning and the 5-year operations and maintenance period.</p>
          </div>
          <div className="cs-record pd-sheet-stack">
            <div className="pd-sheet">
              <p className="pd-sheet-head"><span>Project record</span><span>Toppenish, Washington</span></p>
              <dl>
                {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="funding-section funding-tint" aria-labelledby="yakama-model-title">
        <div className="pd-wrap cs-split">
          <h2 id="yakama-model-title">A Tribal enterprise keeps ownership and site revenues</h2>
          <div>
            <p>The project is structured so the Tribe retains ownership of infrastructure and site revenues, with zero out-of-pocket cost to the Tribe included as part of the delivery positioning.</p>
            <Link className="pd-text-link" href="/programs/ev-charging">Explore EV charging programs <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <section className="funding-section funding-last">
        <div className="pd-wrap">
          <h2>Have a site or an award that needs to become a project?</h2>
          <p>Tell us about it. The first conversation is free.</p>
          <Link className="pd-button" href={primaryHref}>{primaryCta} <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </div>
  );
}
