import Script from "next/script";
import { readFundingContext } from "@/lib/funding/context";
import { disclaimer } from "@/lib/siteContent";
import "@/components/funding/funding.css";

export const metadata = {
  title: "Book a Conversation",
  description: "Book a free first conversation with Amerind Nation. Tell us what you’re working on. You don’t need paperwork to start.",
  alternates: { canonical: "/contact" },
};

const appointment = "https://calendly.com/ampace/meet";

const expectations = [
  "We ask about your situation and what you’re trying to do.",
  "We take your answers back and work through them.",
  "We walk you through where you stand and what would come next.",
];

export default async function Contact({ searchParams }) {
  const context = readFundingContext(await searchParams);
  const topics = [context.audienceLabel, context.planLabel, context.templateTitle, ...context.transactionLabels].filter(Boolean);
  // Calendly records UTM values on the booking, so the visitor does not have to retype their topics.
  const tracking = new URLSearchParams({ utm_source: "amerindnation.com", utm_medium: "booking-page" });
  const detail = [context.for, context.plan, context.template && `template-${context.template}`, ...context.transaction].filter(Boolean).join(" ");
  if (detail) tracking.set("utm_content", detail);
  const calendar = `${appointment}?${tracking}`;

  return (
    <div className="funding-page">
      <section className="funding-hero booking-hero">
        <div className="pd-wrap funding-hero-inner funding-narrow">
          <p className="pd-label">First conversation</p>
          <h1>Book a conversation.</h1>
          <p className="funding-lede">Tell us what you’re working on. The first conversation is free, and you don’t need paperwork to start.</p>
        </div>
      </section>

      <section id="booking" className="funding-section">
        <div className="pd-wrap booking-grid">
          <div className="booking-notes">
            <h2>What to expect</h2>
            <ol>{expectations.map((item) => <li key={item}>{item}</li>)}</ol>
            {topics.length > 0 && (
              <div className="booking-topics">
                <h3>What you told us so far</h3>
                <ul>{topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
                <p>This comes with your booking, so you don’t need to repeat it.</p>
              </div>
            )}
            <p className="booking-fallback">Calendar not loading? <a href={calendar}>Open it in a new page</a>, or email <a href="mailto:jenni@amerindnation.com">jenni@amerindnation.com</a>.</p>
            <p className="booking-disclaimer">{disclaimer}</p>
          </div>
          <div className="booking-calendar">
            <div className="calendly-inline-widget" data-url={calendar} />
          </div>
        </div>
      </section>

      <Script src="https://assets.calendly.com/assets/external/widget.js" strategy="lazyOnload" />
    </div>
  );
}
