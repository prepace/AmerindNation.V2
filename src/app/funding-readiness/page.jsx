import Link from "next/link";
import FundingChecklist from "@/components/funding/FundingChecklist";
import FundingJump from "@/components/funding/FundingJump";
import FundingLibrary from "@/components/funding/FundingLibrary";
import TransactionSupplements from "@/components/funding/TransactionSupplements";
import { AssessmentLink, FundingFaq, FundingHandoff } from "@/components/funding/FundingSections";
import { channels, guideQuestions, phases, preparationGroups } from "@/components/funding/guide-content";
import "@/components/funding/funding.css";

export const metadata = {
  title: "Funding Planning & Loan Preparation",
  description: "Build a funding file you can reuse. Compare lending paths, work through the loan preparation checklist, and download free borrower templates.",
  alternates: { canonical: "/funding-readiness" },
};

const steps = [
  ["Talk through the plan", "Start with the idea, unfinished budget, or plan you already have. We’ll discuss your purpose, costs, timing, funding sources, and how you expect to repay the loan."],
  ["Bring what you already have", "Have relevant plans, budgets, statements, quotes, or agreements available to discuss. During the assessment we’ll explain which materials matter and how to share them."],
  ["Prepare and review", "Under an agreed scope, we prepare the funding brief and relevant schedules, projections, and next questions. You review and confirm the information before sharing it with a lender."],
];

const startingPoints = [
  ["review", "I have a plan to review"],
  ["develop", "I need help developing a plan"],
  ["unsure", "I’m unsure where to start"],
];

function LendingComparison() {
  return (
    <section className="funding-section" id="lending-paths" aria-labelledby="lending-comparison-title">
      <div className="pd-wrap">
        <h2 id="lending-comparison-title">One core funding file. Several possible lending paths.</h2>
        <p className="funding-lede">Start with your business or project, how much you need, how you’ll use the money, and how you expect to repay it. Sources and uses show where the money will come from and what it will pay for.</p>
        <p className="funding-small">These four categories describe places to look for financing and can overlap. The CDFIs/CDCs column covers community development financing. A community development financial institution can also be a bank. SBA certifies specific development companies for its 504 program. <a href="https://www.cdfifund.gov/faq/">U.S. Treasury CDFI Fund</a> · <a href="https://www.sba.gov/loans/504-loans/list-of-certified-development-companies/">SBA 504 program</a></p>
        <dl className="funding-matrix-legend">
          {preparationGroups.map(({ label, detail }) => (
            <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>
          ))}
        </dl>
        <table className="funding-matrix">
          <caption>Amerind Nation’s recommended preparation for each lending path</caption>
          <thead>
            <tr>
              <th scope="col">Preparation item</th>
              {channels.map((channel) => <th scope="col" key={channel}>{channel}</th>)}
            </tr>
          </thead>
          <tbody>
            {preparationGroups.flatMap(({ label, items }, group) => items.map((item) => (
              <tr key={item}>
                <th scope="row">{item}</th>
                {channels.map((channel) => <td key={channel}><span className={`funding-matrix-tag funding-matrix-tag-${group}`}>{label}</span></td>)}
              </tr>
            )))}
          </tbody>
        </table>
        <div className="funding-matrix-mobile">
          <h3>Recommended preparation across all four paths</h3>
          <ul className="funding-chips">{channels.map((channel) => <li key={channel}>{channel}</li>)}</ul>
          {preparationGroups.map(({ label, detail, items }, group) => (
            <div className={`funding-group funding-group-${group}`} key={label}>
              <h4><span className="funding-matrix-tag">{label}</span><span className="funding-group-count">{items.length} items</span></h4>
              <p>{detail}</p>
              <ul className="funding-bullets">{items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </div>
        <p className="funding-matrix-note">This is a preparation guide. The lender, program, borrower, and transaction determine the final documents, reporting periods, eligibility rules, and underwriting conditions.</p>
        <details className="funding-extra">
          <summary>How far back should my file go?</summary>
          <div>
            <p>As a starting point, gather two to three filed tax years where available, the latest year-to-date financial statements and relevant prior statements, and an initial three months of business bank statements. For forecasts, start with 12 to 24 months. The free forecast template covers 24 months.</p>
            <p>Use the history that actually exists and flag any missing records. The lender can confirm periods and acceptable alternatives. <a href="https://www.sba.gov/loans/lender-match/">SBA financing preparation guide</a> · <a href="https://www.sba.gov/loans/7a-loans/">SBA 7(a) program guidance</a></p>
          </div>
        </details>
        <div className="pd-actions funding-actions"><AssessmentLink className="pd-text-link" /></div>
      </div>
    </section>
  );
}

export default function FundingReadiness() {
  return (
    <div className="funding-page">
      <section className="funding-hero">
        <div className="pd-wrap funding-hero-inner funding-hero-split">
          <div>
            <p className="pd-label">Funding Planning &amp; Loan Preparation</p>
            <h1>Start with a plan. We’ll help prepare your funding file.</h1>
            <p className="funding-lede">Bring the idea, plan, and records you have today. Amerind Nation helps clarify your budget, funding need, and repayment path, then helps prepare the documents you can review and use with prospective lenders.</p>
            <div className="pd-actions">
              <AssessmentLink />
              <Link className="pd-text-link" href="/resources/funding-templates">Download Free Templates <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <aside className="funding-hero-sheet pd-sheet-stack" aria-label="The four phases of loan preparation">
            <div className="pd-sheet">
              <p className="pd-sheet-head"><span>Loan preparation</span><span>Four phases</span></p>
              <ol>
                {phases.map(({ id, title, purpose }) => (
                  <li key={id}><a href="#loan-checklist"><span className="funding-toc-title">{title}</span><span className="funding-toc-purpose">{purpose}</span></a></li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>
      <FundingJump />

      <section className="funding-section funding-tint" aria-labelledby="funding-process-title">
        <div className="pd-wrap">
          <h2 id="funding-process-title">What working together looks like</h2>
          <p className="funding-lede">Start with a focused Funding &amp; Delivery Assessment. We’ll discuss what you need and the scope, deliverables, and fees or quotation process for any further work.</p>
          <ol className="funding-steps">
            {steps.map(([heading, description]) => <li key={heading}><h3>{heading}</h3><p>{description}</p></li>)}
          </ol>
          <h3>Where are you starting?</h3>
          <div className="pd-actions funding-starting-points">
            {startingPoints.map(([plan, label]) => <AssessmentLink key={plan} context={{ plan }} className="funding-secondary-button">{label}</AssessmentLink>)}
          </div>
        </div>
      </section>

      <LendingComparison />

      <section className="funding-section funding-tint" id="loan-checklist" aria-labelledby="loan-checklist-title">
        <div className="pd-wrap">
          <h2 id="loan-checklist-title">Four phases of loan preparation</h2>
          <p className="funding-lede">Use this checklist to see where you are and what to discuss next. Status selections stay on this page until you leave or reload it.</p>
          <FundingChecklist />
          <FundingHandoff />
        </div>
      </section>

      <section className="funding-section" id="transaction-types" aria-labelledby="transaction-title">
        <div className="pd-wrap">
          <h2 id="transaction-title">What to gather for your transaction</h2>
          <p className="funding-lede">Different projects can call for different records. Select one or more types to see the additional items that may apply.</p>
          <TransactionSupplements />
        </div>
      </section>

      <div id="funding-templates">
        <FundingLibrary compact />
      </div>
      <FundingFaq questions={guideQuestions} />
      <section className="funding-section funding-last">
        <div className="pd-wrap">
          <h2>Start with the project you have</h2>
          <p>Bring what you know about the project and the questions you’re working through. We’ll discuss the next planning step.</p>
          <AssessmentLink />
        </div>
      </section>
    </div>
  );
}
