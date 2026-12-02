import Link from "next/link";
import { fundingHref } from "@/lib/funding/context";

export const templateLibraryHref = "/resources/funding-templates";

export function AssessmentLink({ context = {}, children = "Start My Funding Plan", className = "pd-button" }) {
  return (
    <Link className={className} href={`${fundingHref("/contact", context)}#booking`}>
      {children}<span aria-hidden="true">→</span>
    </Link>
  );
}

export function FundingHandoff({ context, title = "Ready for us to put your funding plan together?", children }) {
  return (
    <aside className="funding-handoff">
      <div>
        <h3>{title}</h3>
        {children ?? (
          <p>Bring your idea, your existing plan, and the records you already have. We can help clarify the project, develop the budget and repayment assumptions, and agree on the documents to prepare for review.</p>
        )}
        <p className="funding-small">Templates are free. We discuss the scope, deliverables, and fees or quotation process before you decide whether to engage us.</p>
      </div>
      <div className="pd-actions">
        <AssessmentLink context={context} />
        <Link className="pd-text-link" href={templateLibraryHref}>Keep Exploring Free Resources</Link>
      </div>
    </aside>
  );
}

export function FundingFaq({ questions, title = "Common questions" }) {
  return (
    <section className="funding-section" id="funding-questions" aria-labelledby="funding-questions-title">
      <div className="pd-wrap funding-narrow">
        <h2 id="funding-questions-title">{title}</h2>
        <div className="funding-faq">
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
