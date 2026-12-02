"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { groups, types, getAreas } from "@/lib/planning-demo/catalog";
import { demoSignatureConsent } from "@/lib/planning-demo/signature";
import { areaFee, money, priceAreas } from "@/lib/sovereignty/pricing";
import "./builder.css";

const exampleNames = {
  tribal: "Example Nation",
  state: "Example State Agency",
  local: "Example Town",
  "for-profit": "Example Company",
  nonprofit: "Example Nonprofit",
};

const initialContact = {
  contact: "Alex Example",
  title: "Planning representative",
  email: "alex@example.org",
  phone: "",
  notes: "",
};

function initialSelection(typeId, explicitArea) {
  if (!typeId) return [];
  const available = getAreas(typeId);
  if (available.some(({ slug }) => slug === explicitArea)) return [explicitArea];
  return typeId === "tribal" && available.some(({ slug }) => slug === "energy") ? ["energy"] : [];
}

function openDownload(url, filename) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function FeeSummary({ selected, areas, type, group }) {
  const fees = priceAreas(selected);
  const names = new Map(areas.map(({ slug, name }) => [slug, name]));
  return (
    <aside className="db-summary" aria-label="Sample planning fees">
      <h2>Your proposal</h2>
      {type && <p className="db-audience">{group?.label} · {type.label}</p>}
      <div className="db-total" aria-live="polite" aria-atomic="true">
        <span>{selected.length} {selected.length === 1 ? "area" : "areas"} selected</span>
        <strong>{money(fees.total)}</strong>
        <span>Sample planning fees</span>
      </div>
      {selected.length > 0 && (
        <ol className="db-lines">
          {selected.map((slug, index) => (
            <li key={slug}><span>{names.get(slug)}</span><span>{money(areaFee(index))}</span></li>
          ))}
        </ol>
      )}
      <dl className="db-split">
        <div><dt>At signing</dt><dd>{money(fees.signing)}</dd></div>
        <div><dt>On delivery</dt><dd>{money(fees.delivery)}</dd></div>
      </dl>
      <details className="db-fee-schedule">
        <summary>How sample fees work</summary>
        <p>The first area is {money(areaFee(0))}, the second is {money(areaFee(1))}, and the third is {money(areaFee(2))}. Each additional area is {money(areaFee(3))}.</p>
      </details>
      <p className="db-disclosure">Fees are illustrative. The sample invoice shows $0 payable. Engagement terms are agreed separately in writing.</p>
    </aside>
  );
}

function DownloadForm({ type, areas, selected, draftFields, onBack }) {
  const [fields, setFields] = useState({
    ...initialContact,
    nation: exampleNames[type.id],
    ...draftFields,
    signature: "",
  });
  const [sign, setSign] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState(null);
  const urlRef = useRef(null);
  const generating = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  function invalidate() {
    setConsent(false);
    setError("");
    setFile(null);
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  }

  function updateField(event) {
    const { name, value } = event.target;
    invalidate();
    setFields((previous) => ({ ...previous, [name]: value }));
  }

  async function download(event) {
    event.preventDefault();
    if (generating.current || !selected.length) return;
    const cleaned = Object.fromEntries(
      Object.entries(fields).map(([name, value]) => [name, value.trim()])
    );
    if (!cleaned.nation || !cleaned.contact || !cleaned.title || !cleaned.email) {
      setError("Enter an organization, representative, title, and email.");
      return;
    }
    if (sign && (!cleaned.signature || !consent)) {
      setError("Type your name and confirm consent to create a signed sample.");
      return;
    }
    if (file) {
      openDownload(file.url, file.filename);
      return;
    }
    generating.current = true;
    setBusy(true);
    setError("");
    try {
      const { generateDemoProposal } = await import("@/lib/planning-demo/pdf");
      const result = await generateDemoProposal({
        type: type.id,
        selected: [...selected],
        fields: { ...cleaned, consent: sign && consent ? "on" : "" },
        signed: sign,
      });
      if (!mounted.current) return;
      const url = URL.createObjectURL(new Blob([result.bytes], { type: "application/pdf" }));
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = url;
      setFile({ filename: result.filename, url });
      openDownload(url, result.filename);
    } catch {
      if (mounted.current) setError("The sample PDF could not be created. Check your connection and try again.");
    } finally {
      generating.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  const labelForBody = type.id === "tribal" ? "Nation name" : "Organization name";
  const bySlug = new Map(areas.map((area) => [area.slug, area]));

  return (
    <>
      <button className="db-back" type="button" onClick={() => onBack(fields)} disabled={busy}>← Edit organization and areas</button>
      <h2 className="db-heading" tabIndex={-1} id="db-review-heading">Review your proposal</h2>
      <p className="db-description">Your PDF includes the selected scopes and an itemized sample invoice. Use the example details below or personalize your copy.</p>
      <div className="db-review-scopes">
        {selected.map((slug) => {
          const area = bySlug.get(slug);
          return (
            <details key={slug}>
              <summary>{area.name}</summary>
              <p>{area.summary}</p>
              <ul>{area.maps.map((item) => <li key={item}>{item}</li>)}</ul>
              <p><b>Deliverable</b> · {area.deliverable}</p>
            </details>
          );
        })}
      </div>
      <form onSubmit={download}>
        <fieldset disabled={busy} className="db-form-fields">
          <legend>Representative details</legend>
          {[
            ["nation", labelForBody, "text"],
            ["contact", "Representative name", "text"],
            ["title", "Title or role", "text"],
            ["email", "Email", "email"],
          ].map(([name, label, type]) => (
            <label key={name}>
              {label}
              <input type={type} name={name} value={fields[name]} onChange={updateField}
                autoComplete="off" maxLength={name === "email" ? 254 : 120} required />
            </label>
          ))}
          <label className="db-span">Planning priorities (optional)
            <textarea rows={3} name="notes" maxLength={800} value={fields.notes} onChange={updateField} />
          </label>
        </fieldset>
        <fieldset disabled={busy} className="db-download-mode">
          <legend>Download format</legend>
          <label>
            <input type="radio" name="format" checked={!sign} onChange={() => { invalidate(); setSign(false); }} />
            Unsigned review copy
          </label>
          <label>
            <input type="radio" name="format" checked={sign} onChange={() => { invalidate(); setSign(true); }} />
            Electronically signed sample
          </label>
          {sign && (
            <div className="db-sign">
              <label>Typed signature<input name="signature" type="text" value={fields.signature} onChange={updateField} autoComplete="off" maxLength={120} required /></label>
              <label className="db-consent">
                <input type="checkbox" checked={consent} onChange={(event) => { invalidate(); setConsent(event.target.checked); }} required />
                {demoSignatureConsent}
              </label>
            </div>
          )}
        </fieldset>
        <p className="db-privacy">Your browser creates the PDF on this device. The proposal and any signature are for review only. An engagement requires a separate written agreement with Amerind.</p>
        {error && <p className="db-error" role="alert">{error}</p>}
        <button className="db-primary" disabled={busy} type="submit">
          {busy ? "Preparing your PDF…" : file ? "Download the same PDF again" : sign ? "Sign and download sample PDF" : "Download unsigned sample PDF"}
          <span aria-hidden="true">↓</span>
        </button>
        {file && <p role="status" className="db-ready">Your sample proposal and invoice are ready. <a href={file.url} download={file.filename}>Save your copy</a>.</p>}
      </form>
    </>
  );
}

function BuilderSession({ initialGroupId, initialTypeId, initialArea }) {
  const [groupId, setGroupId] = useState(initialGroupId);
  const [typeId, setTypeId] = useState(initialTypeId);
  const [selections, setSelections] = useState(() =>
    initialTypeId ? { [initialTypeId]: initialSelection(initialTypeId, initialArea) } : {}
  );
  const [review, setReview] = useState(false);
  const [drafts, setDrafts] = useState({});
  const focusTarget = useRef(null);
  const group = groups.find((item) => item.id === groupId);
  const type = types.find((item) => item.id === typeId);
  const areas = type ? getAreas(type.id) : [];
  const selected = selections[typeId] ?? [];
  const filteredTypes = types.filter((item) => item.group === groupId);

  useEffect(() => {
    if (!focusTarget.current) return;
    document.getElementById(focusTarget.current)?.focus();
    focusTarget.current = null;
  }, [review]);

  function chooseType(id) {
    setTypeId(id);
    if (id) setSelections((previous) => ({
      ...previous,
      [id]: previous[id] ?? initialSelection(id),
    }));
  }

  function toggle(slug) {
    setSelections((previous) => {
      const current = previous[typeId] ?? [];
      return {
        ...previous,
        [typeId]: current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
      };
    });
  }

  function changeStep(next) {
    focusTarget.current = next ? "db-review-heading" : "db-choose-heading";
    setReview(next);
  }

  return (
    <div className="demo-builder">
      <header className="db-header">
        <Link href="/#areas" className="db-back">← Explore planning areas</Link>
        <h1>Build your proposal</h1>
        <p>Choose who the plan is for and the areas you want to cover. Download a sample proposal and invoice for review.</p>
      </header>
      <div className="db-layout">
        <section className="db-work">
          {review && type ? (
            <DownloadForm type={type} areas={areas} selected={selected} draftFields={drafts[typeId]}
              onBack={(fields) => {
                setDrafts((previous) => ({ ...previous, [typeId]: { ...fields, signature: "" } }));
                changeStep(false);
              }} />
          ) : (
            <>
              <h2 id="db-choose-heading" tabIndex={-1} className="db-heading">Who is the plan for?</h2>
              <fieldset className="db-groups" aria-label="Organization group">
                {groups.map((option) => (
                  <label key={option.id} className={groupId === option.id ? "db-checked" : ""}>
                    <span><input type="radio" name="group" value={option.id} checked={groupId === option.id}
                      onChange={() => { setGroupId(option.id); chooseType(""); }} />{option.label}</span>
                    <small>{option.description}</small>
                  </label>
                ))}
              </fieldset>
              {group && (
                <label className="db-type-label">
                  Organization type
                  <select value={typeId} onChange={(event) => chooseType(event.target.value)}>
                    <option value="">Choose an organization type</option>
                    {filteredTypes.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                  </select>
                </label>
              )}
              {type && (
                <fieldset className="db-areas">
                  <legend>Choose planning areas</legend>
                  <p className="db-description">Select in order of priority. The fee schedule applies in the order you choose.</p>
                  {areas.map((area) => (
                    <label key={area.slug} className={selected.includes(area.slug) ? "db-checked" : ""}>
                      <input type="checkbox" checked={selected.includes(area.slug)} onChange={() => toggle(area.slug)} />
                      <span><b>{area.name}</b><small>{area.summary}</small></span>
                    </label>
                  ))}
                </fieldset>
              )}
              {type && <>
                <button type="button" disabled={!selected.length} className="db-primary" onClick={() => changeStep(true)}>
                  Review proposal <span aria-hidden="true">→</span>
                </button>
                {!selected.length && <p className="db-required">Choose at least one area to continue.</p>}
              </>}
            </>
          )}
        </section>
        <FeeSummary selected={selected} areas={areas} type={type} group={group} />
      </div>
    </div>
  );
}

export default function Builder() {
  const params = useSearchParams();
  const requestedGroup = params.get("group");
  const requestedType = types.find((item) => item.id === params.get("type"));
  const groupId = groups.find((item) => item.id === requestedGroup)?.id ?? requestedType?.group ?? "";
  const typeId = requestedType?.group === groupId ? requestedType.id : "";
  const area = params.get("area");
  return <BuilderSession key={JSON.stringify([groupId, typeId, area])}
    initialGroupId={groupId} initialTypeId={typeId} initialArea={area} />;
}
