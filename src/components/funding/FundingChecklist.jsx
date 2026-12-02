"use client";

import { useState } from "react";
import { phases } from "./guide-content";

const statuses = [
  { value: "Have it", tone: "have" },
  { value: "Need help", tone: "help" },
  { value: "Not applicable", short: "N/A", tone: "na" },
  { value: "Unsure", tone: "unsure" },
];

export default function FundingChecklist() {
  const [active, setActive] = useState(phases[0].id);
  const [selections, setSelections] = useState({});
  const [announcement, setAnnouncement] = useState("");
  const [copyFallback, setCopyFallback] = useState("");
  const current = phases.find((phase) => phase.id === active);

  function setStatus(phase, row, value) {
    setSelections((previous) => ({ ...previous, [phase]: { ...previous[phase], [row]: value } }));
    setAnnouncement("");
    setCopyFallback("");
  }

  function selectPhase(id) {
    setActive(id === active ? "" : id);
    setAnnouncement("");
    setCopyFallback("");
  }

  async function copyChecklist() {
    const summary = [
      "Amerind Nation • Loan preparation checklist",
      current.title,
      "",
      ...current.items.map((item, index) => `- ${item} (${selections[current.id]?.[index] || "Unmarked"})`),
      "",
      current.outcome,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      setCopyFallback("");
      setAnnouncement("Phase copied.");
    } catch {
      setCopyFallback(summary);
      setAnnouncement("Select and copy the text below.");
    }
  }

  return (
    <div className="funding-checklist">
      {phases.map((phase, index) => {
        const marked = Object.values(selections[phase.id] ?? {}).filter(Boolean).length;
        const total = phase.items.length;
        return (
          <div className="funding-phase" key={phase.id}>
            <h3>
              <button
                className="funding-phase-toggle"
                type="button"
                aria-expanded={active === phase.id}
                aria-controls={`funding-phase-${phase.id}`}
                onClick={() => selectPhase(phase.id)}
              >
                <span className="funding-phase-index"><span className="pd-visually-hidden">Phase </span>{String(index + 1).padStart(2, "0")}</span>
                <span>{phase.title}</span>
                <span className="funding-phase-count" data-started={marked > 0 || undefined} data-complete={marked === total || undefined}>{marked} of {total} marked</span>
                <span className="funding-disclosure" aria-hidden="true">{active === phase.id ? "−" : "+"}</span>
              </button>
            </h3>
            <div className="funding-phase-meter" aria-hidden="true"><span style={{ width: `${(marked / total) * 100}%` }} /></div>
            <div className="funding-phase-body" id={`funding-phase-${phase.id}`} hidden={active !== phase.id}>
              <p>{phase.purpose}</p>
              <ul className="funding-checklist-rows">
                {phase.items.map((item, row) => {
                  const key = `funding-${phase.id}-item-${row}`;
                  const selected = selections[phase.id]?.[row] || "";
                  return (
                    <li key={item}>
                      <span id={key}>{item}</span>
                      <div className="funding-status" role="group" aria-labelledby={key}>
                        {statuses.map(({ value, short, tone }) => (
                          <button
                            key={value}
                            type="button"
                            className={`funding-status-option funding-status-${tone}`}
                            aria-pressed={selected === value}
                            aria-label={short ? value : undefined}
                            title={short ? value : undefined}
                            onClick={() => setStatus(phase.id, row, selected === value ? "" : value)}
                          >
                            {short ?? value}
                          </button>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="funding-phase-outcome"><strong>Next decision</strong> {phase.outcome}</p>
            </div>
          </div>
        );
      })}
      {current && (
        <>
          <div className="pd-actions funding-checklist-tools">
            <button type="button" className="funding-secondary-button" onClick={copyChecklist}>Copy this phase</button>
            <button type="button" className="funding-secondary-button" onClick={() => window.print()}>Print this phase</button>
            <span className="funding-small" role="status">{announcement}</span>
          </div>
          {copyFallback && <textarea className="funding-copy-fallback" readOnly aria-label="Checklist to copy" value={copyFallback} onFocus={(event) => event.currentTarget.select()} />}
          <article className="funding-checklist-print" aria-hidden="true">
            <h1>Amerind Nation Loan Preparation Checklist</h1>
            <h2>Phase {phases.indexOf(current) + 1} — {current.title}</h2>
            <p>{current.purpose}</p>
            <ul>
              {current.items.map((item, index) => <li key={item}>{item} <strong>({selections[current.id]?.[index] || "Unmarked"})</strong></li>)}
            </ul>
            <p><strong>Next decision</strong> {current.outcome}</p>
          </article>
        </>
      )}
    </div>
  );
}
