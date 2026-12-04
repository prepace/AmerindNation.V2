import Link from "next/link";
import { notFound } from "next/navigation";
import { areas } from "@/lib/sovereignty/areas";
import { PlanHero } from "@/components/sovereignty/PlanContent";

export function generateStaticParams() { return areas.map(({ slug }) => ({ area: slug })); }
export async function generateMetadata({ params }) {
  const { area: slug } = await params;
  const area = areas.find((item) => item.slug === slug);
  return area ? { title: `Tribal ${area.name} Sovereignty Plan`, description: area.purpose } : {};
}
export default async function AreaPage({ params }) {
  const { area: slug } = await params;
  const area = areas.find((item) => item.slug === slug);
  if (!area) notFound();
  return <><PlanHero eyebrow={`${String(areas.indexOf(area) + 1).padStart(2, "0")} / Twelve areas of sovereignty`} title={`Tribal ${area.name} Sovereignty Plan`}><p className="sp-lead">This plan {area.purpose}</p><Link className="sp-back" href="/sovereignty-plans#areas">← Back to the twelve areas</Link></PlanHero>
    <div className="sp-container sp-section sp-area-detail"><section><p className="sp-eyebrow">Understand what is in place</p><h2>What we map</h2><ul className="sp-list">{area.maps.map((item) => <li key={item}>{item}</li>)}</ul>{area.extra ? <p className="sp-note">{area.extra}</p> : null}</section>
    <section className="sp-support"><h2>Capital and technical support</h2><dl><div><dt>Capital</dt><dd>{area.capital}</dd></div><div><dt>Technical</dt><dd>{area.technical}</dd></div></dl>{area.note ? <p className="sp-note">{area.note}</p> : null}<h2>The application</h2><p>One prepared application for {area.application.replace(/^one /, "a ")}</p></section>
    {slug === "energy" ? <section className="sp-energy-notice"><p className="sp-eyebrow">Current application window</p><h2>A timely place to begin.</h2><p>The current DOE Grid Resilience formula grant round closes February 17, 2027, at 11:59 p.m. Eastern. The program publishes formula allocations for eligible Tribes. An allocation is not an award, and DOE makes the final decision.</p><p>The plan maps a defined project, utility coordination, and the match requirements. Requirements and eligibility are confirmed for the Tribe before its application is prepared.</p><a href="https://www.energy.gov/oe/grid-resilience-state-and-tribal-formula-grants-program" target="_blank" rel="noreferrer">Read the DOE program requirements <span className="sp-sr">(opens in a new tab)</span> ↗</a><p className="sp-help">Deadline checked November 6, 2026. No grant award or savings is promised.</p></section> : null}
    <section className="sp-area-cta"><h2>Talk with us about this area.</h2><p>The priorities, decisions, and finished plan stay with the Tribe. The first conversation is free.</p><div className="sp-actions"><Link className="sp-button" href="/contact?for=government#booking">Book a conversation <span aria-hidden="true">→</span></Link></div></section></div>
  </>;
}
