import Image from "next/image";
import Link from "next/link";
import { ecosystem, primaryCta, primaryHref } from "@/lib/siteContent";
import "@/components/funding/funding.css";
import "@/components/pages.css";

export const metadata = {
  title: "About",
  description: "About Amerind Nation, a Native-owned planning and funding firm for governments and business owners.",
  alternates: { canonical: "/about" },
};

const team = [
  {
    name: "Jenni Schlosberg",
    title: "Founder and CEO",
    role: "Operations, partner coordination, and compliance support",
    image: "/jenni.png",
    email: "jenni@amerindnation.com",
  },
  {
    name: "Pace Ellsworth",
    title: "Co-Founder and CIO",
    role: "Strategic funding, project structuring, and delivery coordination",
    image: "/pace.png",
    email: "pace@amerindnation.com",
  },
];

// The other Amerind initiatives; the ones with a page or site of their own are linked.
const initiatives = ecosystem.filter(({ name }) => name !== "Nation");

export default function About() {
  return (
    <div className="funding-page">
      <section className="funding-hero">
        <div className="pd-wrap funding-hero-inner funding-narrow">
          <p className="pd-label">About</p>
          <h1>Native-owned, and built to see projects through.</h1>
          <p className="funding-lede">Amerind Nation is a planning and funding firm. We help governments and business owners turn a need into a plan that can be funded and built.</p>
        </div>
      </section>

      <section className="funding-section" aria-labelledby="about-story-title">
        <div className="pd-wrap cs-split">
          <h2 id="about-story-title">Our story</h2>
          <div>
            <p>Amerind Nation is Native-owned and relationship-first, with deep experience in rural and Tribal development.</p>
            <p>We support rural, Tribal, nonprofit, public-benefit, and infrastructure projects where opportunity, eligibility, partner roles, and delivery capacity must be aligned before a project can move.</p>
            <p>The firm works across funding strategy, application development, capital stack planning, owner representation, implementation planning, and compliance-aware delivery. The goal is not just to submit. The goal is to help owners carry a fundable project into execution.</p>
          </div>
        </div>
      </section>

      <section className="funding-section funding-tint" aria-labelledby="about-team-title">
        <div className="pd-wrap">
          <h2 id="about-team-title">Who you’ll work with</h2>
          <ul className="about-team">
            {team.map(({ name, title, role, image, email }) => (
              <li key={name}>
                <Image src={image} alt={name} width={132} height={132} />
                <div>
                  <h3>{name}</h3>
                  <p className="about-role">{title}</p>
                  <p>{role}</p>
                  <a href={`mailto:${email}`}>{email}</a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="funding-section" aria-labelledby="about-initiatives-title">
        <div className="pd-wrap cs-split">
          <div>
            <h2 id="about-initiatives-title">Related initiatives</h2>
            <p>Related initiatives support Amerind’s broader work in housing, procurement, education, rural development, technology, and research.</p>
          </div>
          <ul className="about-initiatives">
            {initiatives.map(({ name, role, status, href, external }) => (
              <li key={name}>
                {external
                  ? <a className="about-name" href={href} target="_blank" rel="noreferrer">{name}<span className="pd-visually-hidden"> (opens in a new tab)</span></a>
                  : href
                    ? <Link className="about-name" href={href}>{name}</Link>
                    : <span className="about-name">{name}</span>}
                <span className="about-what">{role}</span>
                <span className="about-status">{status}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="funding-section funding-last">
        <div className="pd-wrap">
          <h2>Start with a conversation</h2>
          <p>Tell us what you’re working on. The first conversation is free.</p>
          <Link className="pd-button" href={primaryHref}>{primaryCta} <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </div>
  );
}
