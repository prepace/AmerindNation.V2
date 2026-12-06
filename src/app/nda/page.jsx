import Script from "next/script";
import "@/components/funding/funding.css";

export const metadata = {
  title: "Request a Confidentiality Agreement",
  description: "Request Amerind Nation’s confidentiality and non-circumvention agreement for electronic signature.",
  alternates: { canonical: "/nda" },
};

const formId = "4TBpPVM5zHB8YJ7ZxiL0";
const formUrl = `https://api.leadconnectorhq.com/widget/form/${formId}`;
const iframeId = `inline-${formId}`;
const formHeight = 1200;
const agreementPdfUrl = "/downloads/amerind-nation-nda.pdf";

export default function AgreementRequest() {
  return (
    <div className="funding-page">
      <section className="funding-hero booking-hero">
        <div className="pd-wrap funding-hero-inner funding-narrow">
          <h1>Request a confidentiality agreement</h1>
          <p className="funding-lede">Complete the form below. We’ll email you a link to sign the confidentiality and non-circumvention agreement.</p>
        </div>
      </section>

      <div className="pd-wrap funding-section">
        <div className="mx-auto max-w-2xl">
          <details className="mb-6 rounded border border-[var(--pd-rule)] p-4">
            <summary className="cursor-pointer font-semibold">Preview the blank agreement (PDF)</summary>
            <p className="my-3">
              <a className="pd-text-link" href={agreementPdfUrl} target="_blank" rel="noopener">
                Open the PDF in a new tab
              </a>
            </p>
            <iframe
              title="Blank Amerind Nation confidentiality and non-circumvention agreement"
              src={agreementPdfUrl}
              loading="lazy"
              className="block h-[min(70vh,48rem)] w-full rounded border-0"
            />
          </details>
          <iframe
            id={iframeId}
            title="Amerind Nation NDA Request Form"
            src={formUrl}
            width="100%"
            height={formHeight}
            className="block w-full rounded border-0"
            data-layout="{'id':'INLINE'}"
            data-trigger-type="alwaysShow"
            data-activation-type="alwaysActivated"
            data-deactivation-type="neverDeactivate"
            data-form-name="NDA Request Form"
            data-height={formHeight}
            data-layout-iframe-id={iframeId}
            data-form-id={formId}
            data-cookie-consent="true"
            data-cookie-consent-provider="auto"
          />
          <p><a className="pd-text-link" href={formUrl}>Open the agreement request form directly</a></p>
        </div>
      </div>

      <Script src="https://link.msgsndr.com/js/form_embed.js" strategy="afterInteractive" />
    </div>
  );
}
