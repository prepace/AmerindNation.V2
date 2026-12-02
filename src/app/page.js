import Link from "next/link";
import PlanningCatalog from "@/components/planning-demo/PlanningCatalog";
import { primaryCta, proposalHref } from "@/lib/siteContent";

export const metadata = { alternates: { canonical: "/" } };

const stages = [
  { name: "Listen", body: "Tell us what matters to your leadership, what is already underway, and which decisions are coming up." },
  { name: "Map", body: "Together we identify the systems, records, people, and agreements behind each area you choose." },
  { name: "Plan", body: "You receive a written plan showing your options, who can act, and what to do first. You decide what happens next." },
];

export default function Home() {
  return (
    <div className="pd-home">
      <section className="pd-hero" aria-labelledby="pd-home-title">
        <div className="pd-wrap pd-hero-grid">
          <div className="pd-hero-copy">
            <h1 id="pd-home-title">A written plan for the work ahead.</h1>
            <p>Amerind Nation is a Native-owned planning firm. Choose the areas that matter to your government or organization. We map what’s in place, identify who makes the decisions, and write a plan you can act on.</p>
            <div className="pd-actions">
              <Link className="pd-button pd-button-light" href={proposalHref}>{primaryCta} <span aria-hidden="true">→</span></Link>
              <Link className="pd-text-link" href="/funding-readiness">Funding Readiness <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <figure className="pd-hero-figure pd-sheet-stack">
            <div className="pd-sheet">
              <figcaption className="pd-sheet-head"><span>Illustrative plan excerpt</span><span>Energy planning</span></figcaption>
              <h2 className="pd-sheet-title">Backup power for public buildings</h2>
              <p className="pd-sheet-question">Which systems need to stay running during an outage?</p>
              <dl>
                <div><dt>What exists</dt><dd>The town uses its community center as a shelter during outages. Its emergency power capacity is undocumented.</dd></div>
                <div><dt>Who decides</dt><dd>Facilities staff assess the equipment. The town council approves capital spending.</dd></div>
                <div><dt>First step</dt><dd><mark>List the loads the shelter needs</mark>, then compare that list with the equipment already on site.</dd></div>
              </dl>
            </div>
          </figure>
        </div>
      </section>

      <PlanningCatalog />

      <section className="pd-method" id="method" aria-labelledby="pd-method-title">
        <div className="pd-wrap">
          <h2 id="pd-method-title">How planning works</h2>
          <ol>{stages.map(({ name, body }) => <li key={name}><h3>{name}</h3><p>{body}</p></li>)}</ol>
        </div>
      </section>

      <section className="pd-fees" id="fees" aria-labelledby="pd-fees-title">
        <div className="pd-wrap pd-fees-row">
          <div><h2 id="pd-fees-title">See the scope and fees.</h2><p>Choose your areas to see the scope, the installment at signing, and the balance on delivery. Download a sample proposal to review with your team.</p><p className="pd-fees-note">No grant award or savings is promised. All terms are confirmed in writing.</p></div>
          <Link className="pd-button pd-button-light" href={proposalHref}>{primaryCta} <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </div>
  );
}
