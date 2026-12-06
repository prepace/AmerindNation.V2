import Script from "next/script";
import "@/components/funding/funding.css";
import AgreementPreview, { AgreementPreviewLink } from "./AgreementPreview";
import { agreement } from "./agreement-text";
import "./agreement-preview.css";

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
          <p className="funding-lede">
            <AgreementPreviewLink pdfUrl={agreementPdfUrl} />, then complete the form below.
            {" "}We’ll email you a link to sign the confidentiality and non-circumvention agreement.
          </p>
        </div>
      </section>

      <div className="pd-wrap funding-section">
        <div className="mx-auto max-w-2xl">
          <AgreementPreview pdfUrl={agreementPdfUrl} title={agreement.title}>
            <p className="nda-preview-roles">{agreement.roles}</p>
            <p>{agreement.introduction}</p>
            <ul className="nda-preview-fields">
              {agreement.recipientFields.map((label) => <li key={label}>{label}</li>)}
            </ul>
            <p>{agreement.parties}</p>

            <h3>{agreement.termsHeading}</h3>
            {agreement.sections.map(({ heading, paragraphs }) => (
              <section key={heading} className="nda-preview-clause">
                <h4>{heading}</h4>
                {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </section>
            ))}

            <h3>{agreement.executionHeading}</h3>
            <p>{agreement.executionText}</p>
            <div className="nda-preview-signers">
              {agreement.signers.map((signer) => (
                <section key={signer}>
                  <h4>{signer}</h4>
                  <ul className="nda-preview-fields">
                    {agreement.signatureFields.map((label) => <li key={label}>{label}</li>)}
                  </ul>
                </section>
              ))}
            </div>
          </AgreementPreview>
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
