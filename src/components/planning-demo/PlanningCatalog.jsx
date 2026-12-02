"use client";

import { useState } from "react";
import Link from "next/link";
import { groups, types, getAreas } from "@/lib/planning-demo/catalog";
import { proposalHref } from "@/lib/siteContent";

export default function PlanningCatalog() {
  const [groupId, setGroupId] = useState("");
  const [typeId, setTypeId] = useState("");
  const selectedType = types.find((item) => item.id === typeId);
  const areas = selectedType ? getAreas(typeId) : [];
  const params = new URLSearchParams({ group: groupId, type: typeId });

  function selectGroup(id) {
    setGroupId(id);
    setTypeId("");
  }

  return (
    <section id="areas" className="pd-catalog pd-wrap" aria-labelledby="pd-areas-title">
      <div className="pd-catalog-heading"><div><p className="pd-label">Planning areas</p><h2 id="pd-areas-title">Who is the plan for?</h2></div><p>Choose the group commissioning the work to explore the areas available to it.</p></div>
      <fieldset className="pd-group-options">
        <legend className="pd-visually-hidden">Organization group</legend>
        {groups.map((group) => (
          <label key={group.id} className={`pd-group-card${groupId === group.id ? " pd-active" : ""}`}>
            <input type="radio" name="planning-group" value={group.id} checked={groupId === group.id} onChange={() => selectGroup(group.id)} />
            <span className="pd-group-name">{group.label}</span>
            <span className="pd-radio-mark" aria-hidden="true" />
            <span className="pd-group-description">{group.description}</span>
          </label>
        ))}
      </fieldset>
      {groupId && (
        <div className="pd-type-panel">
          <fieldset className="pd-type-options">
            <legend>Which type of organization?</legend>
            <div>{types.filter((item) => item.group === groupId).map((item) => (
              <label className={typeId === item.id ? "pd-active" : ""} key={item.id}>
                <input type="radio" name="planning-type" value={item.id} checked={typeId === item.id} onChange={() => setTypeId(item.id)} />
                <span>{item.label}</span>
              </label>
            ))}</div>
          </fieldset>
        </div>
      )}
      {selectedType && (
        <div className="pd-catalog-results" key={typeId}>
          <div className="pd-result-title"><h3>{selectedType.label} planning areas</h3><span role="status">{areas.length} areas</span></div>
          <div className="pd-areas-list">{areas.map((area) => (
            <details key={area.slug}>
              <summary><span className="pd-area-name">{area.name}</span><span className="pd-area-description">{area.summary}</span><span className="pd-expand" aria-hidden="true" /></summary>
              <div className="pd-area-body">
                <div><h4>What we map</h4><ul>{area.maps.map((item) => <li key={item}>{item}</li>)}</ul></div>
                <div><h4>What you receive</h4><p>{area.deliverable}</p><Link className="pd-text-link" href={`${proposalHref}?${params.toString()}&area=${encodeURIComponent(area.slug)}`}>Build a proposal with {area.name} <span aria-hidden="true">→</span></Link></div>
              </div>
            </details>
          ))}</div>
          <div className="pd-catalog-actions"><Link className="pd-button" href={`${proposalHref}?${params.toString()}`}>Build your proposal <span aria-hidden="true">→</span></Link>{typeId === "tribal" && <Link className="pd-text-link" href="/sovereignty-plans">View Tribal Sovereignty Plans <span aria-hidden="true">↗</span></Link>}</div>
        </div>
      )}
    </section>
  );
}
