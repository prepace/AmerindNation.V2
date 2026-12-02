import Script from "next/script";
import Link from "next/link";
import { PageHero, SectionHeader } from "@/components/Marketing";
import { readFundingContext } from "@/lib/funding/context";
import { disclaimer } from "@/lib/siteContent";

export const metadata = {
  title: "Request Assessment",
  description: "Schedule a funding and delivery assessment with Amerind Nation.",
};

const appointment = "https://calendly.com/ampace/meet";

export default async function Contact({ searchParams }) {
  const { planLabel, template, templateTitle, transactionLabels } = readFundingContext(await searchParams);
  const hasFundingContext = planLabel || templateTitle || transactionLabels.length > 0;
  return (
    <>
      <PageHero
        eyebrow="Request Assessment"
        title="Schedule a Funding & Delivery Assessment."
        description="Bring a project, site, award notice, funding opportunity, or early infrastructure concept. Amerind will help determine whether it can become a fundable, buildable plan."
      />

      <section id="booking" className="scroll-mt-6 px-5 py-20 md:px-8">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <SectionHeader
              eyebrow="Book a Meeting"
              title="Choose a time to talk through fit, timing, and next steps."
              description="The assessment is best for owners, partners, and organizations with a real project, active opportunity, site, or funding question."
            />
            {hasFundingContext && (
              <div className="mt-6 rounded-md border border-[#e1dacb] bg-[#fbf7ed] p-5">
                <h3 className="text-xl">Topics you chose</h3>
                <ul className="mt-3 space-y-1 text-sm text-[#425448]">
                  {planLabel && <li>{planLabel}</li>}
                  {templateTitle && <li>{templateTitle}</li>}
                  {transactionLabels.map((label) => <li key={label}>{label}</li>)}
                </ul>
                <p className="mt-3 text-sm text-[#425448]">Use this list when describing what you’d like to discuss at the assessment.</p>
                <Link className="pd-text-link" href={template ? `/resources/funding-templates#template-${template}` : "/funding-readiness"}>
                  Update your topics
                </Link>
              </div>
            )}
            <p className="mt-5 text-[#425448]">Bring a summary of your idea and the records you have. During the assessment, we’ll discuss the next steps, how to share relevant records, and the scope and fees for any preparation work.</p>
            <a className="pd-text-link mt-3" href={appointment}>Open the assessment calendar</a>
            <p className="mt-2 text-sm text-[#425448]">For scheduling questions, email <a className="underline" href="mailto:jenni@amerindnation.com">jenni@amerindnation.com</a>.</p>
            <p className="mt-8 rounded-md border border-[#e1dacb] bg-white p-5 text-sm leading-6 text-[#56645f]">
              {disclaimer}
            </p>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#e1dacb] bg-white shadow-sm">
            <div
              className="calendly-inline-widget"
              data-url={appointment}
              style={{ height: "700px" }}
            />
          </div>
        </div>
      </section>

      <Script
        src="https://assets.calendly.com/assets/external/widget.js"
        strategy="lazyOnload"
      />
    </>
  );
}
