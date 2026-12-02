import Link from "next/link";
import { AssessmentLink, FundingFaq, FundingHandoff, templateLibraryHref } from "@/components/funding/FundingSections";
import { readFundingContext } from "@/lib/funding/context";
import "@/components/funding/funding.css";

export const metadata = {
  title: "Document Preparation Consultation",
  description: "Get help identifying the documents your funding project needs. Bring your existing materials to a Funding & Delivery Assessment.",
  alternates: { canonical: "/document-preparation-consultation" },
};

const documentGroups = [
  ["Project and ownership", "Planning & Funding Brief, Business & Ownership Profile, and Management Background"],
  ["Budget and finances", "Sources & Uses, Business Debt Schedule, Assets & Collateral, and Financial Projections"],
  ["Evidence and follow-up", "Business Contacts & References and the Loan Preparation Checklist. Personal financial statements are relevant only for some financing paths."],
];

const questions = [
  ["Can I start with an unfinished plan?", "Yes. Bring the plan, notes, or idea you have. The assessment can identify what needs more work and which records are useful."],
  ["How should I bring my records?", "Start with the plans, budgets, statements, quotes, and agreements you already have. During the assessment we’ll discuss which records to share and how to send them."],
  ["What will preparation cost?", "We’ll discuss the scope, deliverables, and applicable fees or quotation process before you agree to work. The downloadable templates are free."],
  ["Do the offline forms send you my answers?", "Your answers stay on your device. The forms let you save and reopen a local copy. Ask us how to share the documents if you want help reviewing them."],
  ["How does document preparation fit into broader planning?", "Document preparation organizes your project details for review. Broader planning can help develop those details when the project scope, budget, forecast, or repayment approach still needs work."],
];

export default async function Consultation({ searchParams }) {
  const context = readFundingContext(await searchParams);
  const selected = [context.templateTitle, context.planLabel, ...context.transactionLabels].filter(Boolean);

  return (
    <div className="funding-page">
      <section className="funding-hero" id="assessment">
        <div className="pd-wrap funding-hero-inner funding-narrow">
          <p className="pd-label">Document Preparation Consultation</p>
          <h1>Let’s fill these out together.</h1>
          <p className="funding-lede">Bring your idea, your plan, and whatever records you already have. We’ll help identify the documents that fit your situation, clarify what’s missing, and discuss what preparation work you need. You can talk with us before completing any templates.</p>
          {selected.length > 0 && <p className="funding-selected"><strong>Your topics</strong> {selected.join(" · ")}. <Link href={templateLibraryHref}>Choose a different template</Link></p>}
          <p className="funding-next-step">Start with a Funding &amp; Delivery Assessment. We’ll discuss the project and the scope, deliverables, and fees or quotation process for any further work.</p>
          <div className="pd-actions">
            <AssessmentLink context={context}>Schedule a Funding &amp; Delivery Assessment</AssessmentLink>
            <Link className="pd-text-link" href={templateLibraryHref}>Browse Free Templates</Link>
          </div>
        </div>
      </section>
      <section className="funding-section" aria-labelledby="consultation-docs-title">
        <div className="pd-wrap">
          <h2 id="consultation-docs-title">What we can help prepare</h2>
          <ul className="funding-steps">
            {documentGroups.map(([heading, description]) => <li key={heading}><h3>{heading}</h3><p>{description}</p></li>)}
          </ul>
        </div>
      </section>
      <section className="funding-section funding-tint" aria-labelledby="consultation-records-title">
        <div className="pd-wrap funding-narrow">
          <h2 id="consultation-records-title">Bring what you already have</h2>
          <p className="funding-lede">Plans, notes, budgets, financial statements, quotes, and relevant agreements are all useful starting points. Incomplete or disorganized records are fine. We’ll discuss which materials matter and how to share them.</p>
          <h3>How preparation works</h3>
          <ol className="funding-numbered">
            <li>Talk through the project, funding need, and information already available.</li>
            <li>Identify the relevant documents and gaps, then agree on the scope of preparation.</li>
            <li>Under that scope, we assemble the documents for you to review, correct, and confirm.</li>
          </ol>
          <h3>What you leave the assessment with</h3>
          <p>A clearer list of relevant documents, the information still needed, and the next step for getting the preparation work done.</p>
          <FundingHandoff title="Need a plan behind the paperwork?" context={context}>
            <p>We can help develop the project scope, budget, forecasts, and repayment assumptions that go into a funding file. Bring your idea and the records you already have. Under an agreed scope, we prepare the relevant documents and return them for review.</p>
          </FundingHandoff>
        </div>
      </section>
      <FundingFaq questions={questions} title="Practical questions" />
      <section className="funding-section funding-last">
        <div className="pd-wrap">
          <h2>Discuss your documents with Amerind Nation</h2>
          <div className="pd-actions">
            <AssessmentLink context={context}>Schedule a Funding &amp; Delivery Assessment</AssessmentLink>
            <Link className="pd-text-link" href={templateLibraryHref}>Browse Free Templates</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
