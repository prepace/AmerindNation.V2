"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { proposalTerms, signatureConsent } from "@/lib/sovereignty/terms";
import { areas } from "@/lib/sovereignty/areas";
import { areaFee, money, priceAreas, pricingDisclosure } from "@/lib/sovereignty/pricing";
import { useProposal } from "./ProposalProvider";

export function AddArea({ slug }) {
  const { add, selected, ready } = useProposal();
  const [added, setAdded] = useState(false);
  return <div className="sp-actions"><button disabled={!ready} className="sp-button" onClick={() => { add(slug); setAdded(true); }}>Add this area to my proposal <span aria-hidden="true">+</span></button><Link className="sp-text-link" href="/sovereignty-plans/pricing">Continue to Pricing →</Link><p className="sp-feedback" role="status">{added ? "This area is in your proposal." : ready && selected.includes(slug) ? "This area is already selected." : ""}</p></div>;
}

export function FeeSummary({ selected }) {
  const price = priceAreas(selected);
  return <><div className="sp-summary" aria-live="polite" aria-atomic="true"><p className="sp-eyebrow">Your planning fees</p><p className="sp-total">{money(price.total)}</p><p>{price.count} {price.count === 1 ? "area" : "areas"} selected</p><dl><div><dt>At signing</dt><dd>{money(price.signing)}</dd></div><div><dt>On delivery</dt><dd>{money(price.delivery)}</dd></div></dl></div><p className="sp-disclosure">{pricingDisclosure}</p></>;
}

export default function ProposalBuilder({ request = false }) {
  const { selected, toggle, ready } = useProposal();
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [download, setDownload] = useState(null);
  const [signedMode, setSignedMode] = useState(false);
  const [consent, setConsent] = useState(false);
  const success = useRef(null);
  const latestUrl = useRef(null);
  useEffect(() => () => { if (latestUrl.current) URL.revokeObjectURL(latestUrl.current); }, []);

  async function submit(event) {
    event.preventDefault();
    if (!selected.length || status === "generating") return;
    setError("");
    const signed = event.nativeEvent.submitter?.value === "sign";
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (signed && (!fields.signature?.trim() || fields.consent !== "on")) {
      setError("Enter your name and confirm your consent before signing.");
      return;
    }
    setStatus("generating");
    try {
      const { generateProposal } = await import("@/lib/sovereignty/pdf");
      const result = await generateProposal({ fields, selected: [...selected], signed });
      const url = URL.createObjectURL(new Blob([result.bytes], { type: "application/pdf" }));
      if (latestUrl.current) URL.revokeObjectURL(latestUrl.current);
      latestUrl.current = url;
      setDownload({ url, filename: result.filename, reference: result.reference });
      const link = document.createElement("a");
      link.href = url; link.download = result.filename;
      document.body.appendChild(link); link.click(); link.remove();
      setSignedMode(signed); setStatus("downloaded");
      setTimeout(() => success.current?.focus(), 0);
    } catch (failure) { setError(failure.message || "The PDF could not be generated. Please try again."); setStatus("error"); }
  }

  const choices = <fieldset disabled={!ready || status === "generating"}><legend>Areas chosen</legend><p className="sp-help">Energy is selected to start. Add or remove any area. Fees follow the order you choose.</p><div className="sp-choices">{areas.map((area) => {
    const index = selected.indexOf(area.slug);
    return <label key={area.slug} className={index >= 0 ? "is-selected" : ""}><input type="checkbox" name="area" value={area.slug} checked={index >= 0} onChange={() => toggle(area.slug)} /><span>{area.name}</span><span className="sp-choice-price">{index >= 0 ? `${index + 1}. ${money(areaFee(index))}` : ""}</span></label>;
  })}</div></fieldset>;

  return <section className="sp-section sp-container">
    {status === "downloaded" ? <div className="sp-success" tabIndex={-1} ref={success} role="status"><p className="sp-eyebrow">Your document is ready</p><h2>{signedMode ? "Signed proposal and invoice ready." : "Proposal and invoice ready for review."}</h2><p>Keep your copy, then send it to <a href="mailto:jenni@amerindnation.com">jenni@amerindnation.com</a> and <a href="mailto:pace@amerindnation.com">pace@amerindnation.com</a> for written confirmation. Downloading does not notify Amerind or reserve a schedule.</p><a className="sp-download-link" href={download.url} download={download.filename}>Download {download.reference} again</a></div> : null}
    <div className="sp-builder">
    <div>{request ? <form id="proposal-request" onSubmit={submit} inert={status === "generating"} onChange={(event) => {
      if (status === "downloaded") setStatus("idle");
      if (error) setError("");
      if (event.target.name !== "consent" && event.target.name !== "signature") setConsent(false);
    }}>
      <fieldset disabled={status === "generating"}><legend>Your Nation and contact</legend><p className="sp-help">Required fields are marked with an asterisk.</p><div className="sp-fields">{[
        ["nation", "Tribe or Nation name", "text", "organization", true], ["contact", "Contact name", "text", "name", true], ["title", "Title", "text", "organization-title", true], ["email", "Email", "email", "email", true], ["phone", "Phone", "tel", "tel", false],
      ].map(([name, label, type, autoComplete, required]) => <label key={name}>{label}{required ? " *" : ""}<input name={name} type={type} autoComplete={autoComplete} required={required} maxLength={name === "email" ? 254 : 200} /></label>)}</div></fieldset>
      {choices}
      <label className="sp-message">Anything we should know<textarea name="notes" rows={5} maxLength={5000} /><span className="sp-help">Please do not include sensitive records or confidential information.</span></label>
      <section className="sp-signing"><h2>Review your proposal terms</h2><div className="sp-review-terms">{proposalTerms.map(([title, body]) => <details key={title}><summary>{title}</summary><p>{body}</p></details>)}</div><p className="sp-help">You can download an unsigned copy to review the full document first. The download includes the selected scopes, these terms, and the signing invoice.</p>
        <h2>Add your electronic signature</h2><p className="sp-help">Optional for a review copy. Required to sign. Type your name as you wish it to appear. This records your consent; it does not independently verify identity or signing authority.</p>
        <label className="sp-signature-label">Signature (full name)<input name="signature" type="text" maxLength={200} autoComplete="off" /></label>
        <label className="sp-consent"><input name="consent" type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>{signatureConsent}</span></label>
      </section>
      <p className="sp-help">Your contact details and signature stay in this page's memory and the PDF you download. They are not sent to Amerind, stored on our servers, or shared with third parties. Only your chosen area names are saved in this browser tab. This page has no tracking pixels.</p>
    </form> : choices}
    {!request ? <div className="sp-rate-table"><h2>How the fees work</h2><dl>{[["1st area", 36000], ["2nd area", 30000], ["3rd area", 24000], ["4th area and each after", 18000]].map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{money(amount)}<small>{money(amount / 2)} at signing + {money(amount / 2)} on delivery</small></dd></div>)}</dl></div> : null}
    </div>
    <aside className="sp-builder-summary"><FeeSummary selected={selected} />
      {request ? <><h2 className="sp-small-heading">Your chosen areas</h2>{selected.length ? <ol className="sp-chosen">{selected.map((slug, index) => <li key={slug}><span>{areas.find((area) => area.slug === slug).name}</span><span>{money(areaFee(index))}</span></li>)}</ol> : <p>Choose at least one area.</p>}
        {error ? <p className="sp-error" role="alert">{error}</p> : null}
        <button form="proposal-request" className="sp-button" disabled={!ready || !selected.length || status === "generating"} type="submit" name="action" value="sign">{status === "generating" ? "Preparing your PDF…" : "Sign & download proposal + invoice"}<span aria-hidden="true">↓</span></button>
        <button form="proposal-request" className="sp-button sp-button-secondary" disabled={!ready || !selected.length || status === "generating"} type="submit" name="action" value="review">Download unsigned review copy <span aria-hidden="true">↓</span></button>
        <p className="sp-help">The invoice shows the installment due at signing and the balance due on delivery. No payment is collected here. All terms are confirmed in writing.</p>
      </> : <><Link className="sp-button" aria-disabled={!ready || !selected.length} tabIndex={!ready || !selected.length ? -1 : undefined} href={ready && selected.length ? "/sovereignty-plans/request" : "#"} onClick={(event) => { if (!ready || !selected.length) event.preventDefault(); }}>Continue to proposal <span aria-hidden="true">→</span></Link>{!selected.length ? <p className="sp-help" role="status">Choose at least one area to continue.</p> : null}</>}
    </aside>
  </div></section>;
}
