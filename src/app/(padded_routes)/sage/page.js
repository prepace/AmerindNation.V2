import { AssessmentLink, FundingFaq } from "@/components/funding/FundingSections";
import "@/components/funding/funding.css";

export const metadata = {
  title: "Amerind Sage: Funding Help for Business Owners",
  description: "Amerind Sage is Amerind’s front door for business owners. Funding has rules nobody teaches. Tell us what you’re trying to do, and we’ll ask the questions, do the analysis, and show you where you stand. The first conversation is free.",
  alternates: { canonical: "/sage" },
};

const owner = { for: "business" };

const steps = [
  ["Talk it through", "Tell us about the business and what you’re trying to fund. An idea or an unfinished budget is enough."],
  ["We do the analysis", "We take your answers back, work through the numbers, and walk you through where you stand and which kinds of funding fit."],
  ["Gather in stages", "If we work together, we collect records a step at a time and prepare the file with you. We stay with it through funding."],
];

const startingPoints = [
  ["review", "I have a plan to review"],
  ["develop", "I need help developing a plan"],
  ["unsure", "I’m unsure where to start"],
];

const questions = [
  ["Is the first conversation free?", "Yes. We talk through your situation at no charge. If further work makes sense, we agree on it in writing before it starts."],
  ["Do I need a finished business plan?", "Bring the plan, notes, or idea you have today. We can help decide what needs to be developed before financing conversations move forward."],
  ["What if my files are disorganized?", "That’s normal. You don’t need to organize anything before we talk. If we work together, we gather records a step at a time."],
  ["What happens after the first conversation?", "We take your answers back, work through them, and walk you through where you stand. The written plan is yours when you become a client."],
  ["Does sharing my records authorize a credit pull or lender submission?", "A credit pull or lender submission requires separate authorization and your direction."],
];

export default function Sage() {
  return (
    <div className="funding-page">
      <section className="funding-hero">
        <div className="pd-wrap funding-hero-inner funding-hero-split">
          <div>
            <p className="pd-label">Amerind Sage · For business owners</p>
            <h1>Funding has rules nobody teaches. We’ll walk you through them.</h1>
            <p className="funding-lede">Tell us what you’re trying to do. We ask the questions, do the analysis, and show you where you stand and which kinds of funding fit. You don’t need paperwork to start.</p>
            <div className="pd-actions">
              <AssessmentLink context={owner} />
            </div>
            <p className="funding-hero-note">The first conversation is free.</p>
          </div>
          <figure className="funding-hero-sheet pd-sheet-stack">
            <div className="pd-sheet">
              <figcaption className="pd-sheet-head"><span>Illustrative summary</span><span>Equipment purchase</span></figcaption>
              <h2 className="pd-sheet-title">A second production line</h2>
              <p className="pd-sheet-question">Can the business carry a loan for new equipment?</p>
              <dl>
                <div><dt>Where you stand</dt><dd>Three years in business with steady orders. There is no written budget for the purchase yet.</dd></div>
                <div><dt>What could fit</dt><dd>An equipment loan through a local bank or a community lender.</dd></div>
                <div><dt>First step</dt><dd><mark>Price the equipment</mark> from the two quotes on hand, then work out the monthly payment the business can carry.</dd></div>
              </dl>
            </div>
          </figure>
        </div>
      </section>

      <section className="funding-section funding-tint" aria-labelledby="funding-process-title">
        <div className="pd-wrap">
          <h2 id="funding-process-title">What working together looks like</h2>
          <p className="funding-lede">It starts with one conversation, and we ask for very little up front. Sage is Amerind’s front door for business owners, with the same team and the same way of working as Amerind Nation.</p>
          <ol className="funding-steps">
            {steps.map(([heading, description]) => <li key={heading}><h3>{heading}</h3><p>{description}</p></li>)}
          </ol>
          <h3>Where are you starting?</h3>
          <div className="pd-actions funding-starting-points">
            {startingPoints.map(([plan, label]) => <AssessmentLink key={plan} context={{ ...owner, plan }} className="funding-secondary-button">{label}</AssessmentLink>)}
          </div>
        </div>
      </section>

      <FundingFaq questions={questions} />
      <section className="funding-section funding-last">
        <div className="pd-wrap">
          <h2>Start with where you are today</h2>
          <p>Tell us what you’re working on. The first conversation is free.</p>
          <AssessmentLink context={owner} />
        </div>
      </section>
    </div>
  );
}
