import Link from "next/link";
import { areas } from "@/lib/sovereignty/areas";

const summaries = [
  "Constitution, code, membership, elections, government-to-government relations",
  "Treasury, revenue, trust assets, enterprises, workforce",
  "Justice, courts, policing, victim services, emergency management",
  "Territory, stewardship, minerals, environment, water rights",
  "Residential development, assistance, maintenance",
  "Generation, utility authority, grid assets",
  "Agriculture, food systems, food security",
  "Clinical care, behavioral health, public health, family services",
  "Early childhood through adult learning",
  "Language, heritage, ceremony, arts",
  "Roads, transit, buildings, water and wastewater, solid waste, logistics",
  "Data sovereignty, records, broadband",
];

export function PlanHero({ eyebrow = "Your Nation. Your priorities.", title, children }) {
  return <header className="sp-hero"><div className="sp-container"><p className="sp-eyebrow">{eyebrow}</p><h1>{title}</h1>{children}</div></header>;
}

export function AreasGrid() {
  return <section id="areas" className="sp-section sp-container">
    <p className="sp-eyebrow">Twelve areas. One sovereign direction.</p><h2>Choose where to begin.</h2>
    <p className="sp-intro">Start with the areas your Nation chooses. Each has its own written plan and one prepared grant application.</p>
    <div className="sp-grid">{areas.map((area, index) => <Link className="sp-area-card" key={area.slug} href={`/sovereignty-plans/${area.slug}`}>
      <span className="sp-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><h3>{area.name}</h3><p>{summaries[index]}</p><span className="sp-card-link">Explore this plan <span aria-hidden="true">↗</span></span>
    </Link>)}</div>
    <p className="sp-note">Energy can be a timely starting point. Steady power supports work across the other areas. <Link href="/sovereignty-plans/energy">Read about the current application window.</Link></p>
  </section>;
}

export function Process({ full = false }) {
  return <section className="sp-section sp-container" id="process"><p className="sp-eyebrow">How it works</p><h2>Listen. Map. Plan.</h2>
    <div className="sp-steps">{[
      ["Listen", "We meet with the Tribe's leadership and learn its priorities in each chosen area."],
      ["Map", "We analyze the Tribe's systems with three questions. What exists, and what's planned? What data does it run on, and who holds it? Who makes the decisions, and does the Tribe control them?"],
      ["Plan", "We deliver a written plan for each area, with its grant application built alongside it."],
    ].map(([title, body], index) => <article key={title}><span className="sp-step-number">0{index + 1}</span><h3>{title}</h3><p>{body}</p></article>)}</div>
    {full ? <div className="sp-deliverables"><h2>What every plan contains</h2><ol>{[
      ["What exists", "The systems in place and what is planned."], ["The data", "What information the work runs on, and who holds it."], ["The decisions", "Who makes decisions, and what the Tribe controls."], ["The options", "Keep, fix, build, fund."], ["The path", "Recommended order of steps and what each would take."], ["The application", "One grant application prepared for the Tribe to sign and submit."],
    ].map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ol></div> : <Link className="sp-text-link" href="/sovereignty-plans/how-it-works">See what every plan contains →</Link>}
  </section>;
}

export function AfterPlan() {
  return <section className="sp-after"><div className="sp-container sp-section"><p className="sp-eyebrow">After the plan</p><h2>The next step stays yours.</h2>
    <p className="sp-intro">The plans are the Tribe&apos;s to keep. Building comes later, and only when the Tribe asks.</p>
    <ul className="sp-list"><li>Each next step is priced in writing, after the plan and before any work begins.</li><li>For each step, the Tribe can partner with Amerind or tell us what it already has, and we build around it.</li><li>The Tribe owns the assets and the data, and its own people are trained to run them.</li></ul>
    <p className="sp-note">Not included: engineering studies, equipment, construction, and any promise of grant awards or savings.</p>
    <Link className="sp-button" href="/contact?for=government#booking">Book a conversation <span aria-hidden="true">→</span></Link>
  </div></section>;
}

export function PlanContacts() {
  return <aside className="sp-contacts" aria-label="Plan contacts"><div className="sp-container"><div><p className="sp-eyebrow">A conversation, on your terms.</p><h2>Talk with Amerind.</h2></div><div><h3>Fees and funding</h3><p>Jennifer Schlosberg, Founder and CEO</p><a href="mailto:jenni@amerindnation.com">jenni@amerindnation.com</a></div><div><h3>The work</h3><p>Pace Ellsworth, Chief Information Officer</p><a href="mailto:pace@amerindnation.com">pace@amerindnation.com</a></div><p className="sp-terms">All terms are confirmed in writing.</p></div></aside>;
}
