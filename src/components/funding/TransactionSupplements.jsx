"use client";

import { useState } from "react";
import { AssessmentLink } from "./FundingSections";
import { transactions } from "./guide-content";

export default function TransactionSupplements() {
  const [selected, setSelected] = useState([]);
  const [needsHelp, setNeedsHelp] = useState(false);
  const transaction = transactions.filter((option) => selected.includes(option.id));
  const materials = new Map(transaction.flatMap((option) => option.materials.map(({ key, text }) => [key, text])));

  function selectTransaction(id) {
    setNeedsHelp(false);
    setSelected((previous) => previous.includes(id) ? previous.filter((key) => key !== id) : [...previous, id]);
  }

  return (
    <>
      <fieldset className="funding-transactions">
        <legend>Choose the types that fit your project</legend>
        <div className="funding-transaction-options">
          {transactions.map(({ id, title }) => (
            <label key={id}>
              <input type="checkbox" checked={selected.includes(id)} onChange={() => selectTransaction(id)} />
              <span>{title}</span>
            </label>
          ))}
          <label>
            <input type="checkbox" checked={needsHelp} onChange={(event) => {
              setNeedsHelp(event.currentTarget.checked);
              setSelected([]);
            }} />
            <span>Help me choose</span>
          </label>
        </div>
      </fieldset>
      {needsHelp && (
        <div className="funding-transaction-result">
          <h3>Start with what you want to accomplish</h3>
          <p>Bring the project purpose, timing, approximate costs, and what you know about how the funds could be repaid. We’ll discuss which financing paths and preparation steps make sense to explore.</p>
          <AssessmentLink />
        </div>
      )}
      {selected.length > 0 && (
        <div className="funding-transaction-result">
          <h3>Additional material to gather</h3>
          <p role="status">{materials.size} preparation {materials.size === 1 ? "item" : "items"} for {transaction.map(({ title }) => title).join(", ")}.</p>
          <ul className="funding-bullets">
            {[...materials].map(([key, item]) => <li key={key}>{item}</li>)}
          </ul>
          {selected.includes("tribal-borrower") && <p>Specify whether the borrower is a Tribal government, a tribally chartered entity, or an individually owned business. Confirm approvals and land status for that borrower and project.</p>}
          {selected.includes("bridge-financing") && <p>State whether the financing that will repay the bridge loan is proposed, conditionally committed, or funded.</p>}
          <p>Confirm the final list and any more specific requirements with your lender.</p>
          <AssessmentLink context={{ transaction: selected }} />
        </div>
      )}
    </>
  );
}
