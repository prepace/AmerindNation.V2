import Link from "next/link";
import { primaryCta, primaryHref } from "@/lib/siteContent";
import "@/components/funding/funding.css";
import "@/components/pages.css";

export const metadata = {
  title: "Inter Tribal Council Water Quality Technical Assistance",
  description: "Highest-rated / anticipated USBR Native American Affairs technical-assistance award for nine Oklahoma Tribal Nations.",
  alternates: { canonical: "/itc-water" },
};

const stats = [
  ["$675,000", "Anticipated federal funding amount"],
  ["9", "Oklahoma Tribal Nations"],
  ["FY2025", "Technical Assistance to Tribes"],
  ["R25AS00293", "NOFO number"],
];

const record = [
  ["Program", "Bureau of Reclamation / Native American Affairs: Technical Assistance to Tribes FY2025"],
  ["NOFO", "No. R25AS00293"],
  ["Application title", "Inter Tribal Council (Nine OK Tribal Nations) - Drinking Water Quality Testing, Accessibility Assessment & Recommendations"],
  ["Status", "Among the highest rated and being considered for award"],
  ["Anticipated funding", "$675,000 in federal funding"],
];

const conditions = [
  "Agreement development",
  "Eligibility review",
  "Environmental and cultural compliance",
  "Buy America",
  "Davis-Bacon",
  "2 CFR 200 procurement and cost principles",
  "Evidence of non-federal cost share",
];

export default function ItcWater() {
  return (
    <div className="funding-page">
      <section className="funding-hero cs-hero">
        <div className="pd-wrap funding-hero-inner">
          <p className="pd-label">Case study · Highest rated, anticipated award</p>
          <h1>Inter Tribal Council Water Quality Technical Assistance</h1>
          <p className="funding-lede">A Bureau of Reclamation Native American Affairs technical-assistance application for nine Oklahoma Tribal Nations, among the highest rated and being considered for an anticipated $675,000 award.</p>
          <dl className="cs-stats">
            {stats.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="funding-section" aria-labelledby="itc-application-title">
        <div className="pd-wrap cs-split">
          <div>
            <h2 id="itc-application-title">A high-scoring technical-assistance application</h2>
            <p>The application advances drinking water quality testing, accessibility assessment, and recommendations for nine Oklahoma Tribal Nations. Final award terms remain subject to agency review and agreement development.</p>
          </div>
          <div className="cs-record pd-sheet-stack">
            <div className="pd-sheet">
              <p className="pd-sheet-head"><span>Application record</span><span>Northeast Oklahoma</span></p>
              <dl>
                {record.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="funding-section funding-tint" aria-labelledby="itc-conditions-title">
        <div className="pd-wrap cs-split">
          <h2 id="itc-conditions-title">Subject to award and compliance development</h2>
          <div>
            <p>The anticipated award remains subject to final federal requirements, agreement terms, and applicable compliance processes.</p>
            <ul className="cs-chips">{conditions.map((condition) => <li key={condition}>{condition}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="funding-section funding-last">
        <div className="pd-wrap">
          <h2>Working on something for your Nation or your town?</h2>
          <p>Tell us about it. The first conversation is free.</p>
          <Link className="pd-button" href={primaryHref}>{primaryCta} <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </div>
  );
}
