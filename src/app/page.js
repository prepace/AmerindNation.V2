import Link from "next/link";
import { primaryCta, proofPoints } from "@/lib/siteContent";

export const metadata = { alternates: { canonical: "/" } };

const governmentHref = "/contact?for=government#booking";

const stages = [
  { name: "Listen", body: "We sit down with your leadership and ask what matters, what is already underway, and which decisions are coming up." },
  { name: "Map", body: "We take your answers back and work out what is in place, who decides, and where the money could come from." },
  { name: "Plan", body: "We walk you through where you stand and what to do first. The written plan is yours when you engage us, and we stay with it through funding." },
];

const work = proofPoints
  .filter(({ href }) => ["/yakama-ev", "/itc-water", "/partners"].includes(href))
  .map((item) => item.href === "/partners"
    ? { ...item, metric: "53", description: "Fifty-three partner organizations joined this application across regions and disciplines." }
    : item);

export default function Home() {
  return (
    <div className="pd-home">
      <section className="pd-hero" aria-labelledby="pd-home-title">
        <div className="pd-wrap pd-hero-grid">
          <div className="pd-hero-copy">
            <h1 id="pd-home-title">Every plan starts with the right questions.</h1>
            <p>Amerind Nation is a Native-owned planning and funding firm for Tribal and local governments. We listen first, work out where you stand, and stay with the plan through funding.</p>
            <div className="pd-actions">
              <Link className="pd-button pd-button-light" href={governmentHref}>{primaryCta} <span aria-hidden="true">→</span></Link>
              <Link className="pd-text-link" href="/sage">I own a business <span aria-hidden="true">→</span></Link>
            </div>
            <p className="pd-hero-note">The first conversation is free.</p>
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

      <section className="pd-doors" id="doors" aria-labelledby="pd-doors-title">
        <div className="pd-wrap">
          <h2 id="pd-doors-title">Two front doors</h2>
          <div className="pd-doors-grid">
            <article className="pd-door">
              <p className="pd-label">For Tribal and local governments</p>
              <h3>Amerind Nation</h3>
              <p>Councils, resolutions, public money, and long timelines. Our Tribal work is sovereign to sovereign. Towns and Tribes often share the same roads and water, and we can sit in both rooms.</p>
              <div className="pd-door-actions">
                <Link className="pd-text-link" href={governmentHref}>{primaryCta} <span aria-hidden="true">→</span></Link>
                <Link className="pd-door-more" href="/sovereignty-plans">Tribal Sovereignty Plans</Link>
              </div>
            </article>
            <article className="pd-door">
              <p className="pd-label">For business owners</p>
              <h3>Amerind Sage</h3>
              <p>You have a business to run and limited time. Funding has rules nobody teaches. We explain them, ask the questions, and do the analysis with you.</p>
              <div className="pd-door-actions">
                <Link className="pd-text-link" href="/sage">How Sage works <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="pd-method" id="method" aria-labelledby="pd-method-title">
        <div className="pd-wrap">
          <h2 id="pd-method-title">How we work</h2>
          <ol>{stages.map(({ name, body }) => <li key={name}><h3>{name}</h3><p>{body}</p></li>)}</ol>
        </div>
      </section>

      <section className="pd-work" id="work" aria-labelledby="pd-work-title">
        <div className="pd-wrap">
          <h2 id="pd-work-title">Recent work</h2>
          <ul className="pd-work-list">
            {work.map(({ title, status, metric, description, href }) => (
              <li key={href}>
                <Link href={href}>
                  <span className="pd-work-metric">{metric}</span>
                  <span className="pd-work-body">
                    <span className="pd-work-status">{status}</span>
                    <span className="pd-work-title">{title}</span>
                    <span className="pd-work-description">{description}</span>
                  </span>
                  <span className="pd-work-arrow" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pd-fees" id="start" aria-labelledby="pd-start-title">
        <div className="pd-wrap pd-fees-row">
          <div><h2 id="pd-start-title">Start with a conversation.</h2><p>Bring the project, the question, or the idea as it stands. You don’t need paperwork to start, and the first conversation is free.</p><p className="pd-fees-note">No grant award or savings is promised. All terms are confirmed in writing.</p></div>
          <Link className="pd-button pd-button-light" href={governmentHref}>{primaryCta} <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </div>
  );
}
