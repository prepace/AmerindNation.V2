import { createDocumentLayout } from "../sovereignty/pdf-layout.js";
import { areaFee, money, priceAreas } from "../sovereignty/pricing.js";
import { types, getAreas } from "./catalog.js";
import { demoSignatureConsent } from "./signature.js";

const disclosure = "Sample fees only. Nothing is payable. No grant award or savings is promised. All terms are confirmed in writing.";

// Called from the browser only after the visitor requests a sample document.
export async function generateDemoProposal({
  type, selected, fields, signed = false, now = new Date(), id = crypto.randomUUID(), fontBytes,
}) {
  const organization = types.find((entry) => entry.id === type);
  if (!organization) throw new Error("Choose an organization type.");

  const catalog = getAreas(type);
  const scopes = selected.map((slug) => catalog.find((area) => area.slug === slug));
  if (!scopes.length || scopes.includes(undefined) || new Set(selected).size !== selected.length) {
    throw new Error("Choose one or more available planning areas.");
  }
  if (![fields.nation, fields.contact, fields.title, fields.email].every((value) => value?.trim())) {
    throw new Error("Complete the sample organization and contact fields.");
  }
  if (signed && (!fields.signature?.trim() || fields.consent !== "on")) {
    throw new Error("Type a name and confirm your consent to sign the sample.");
  }

  const group = organization.group === "public" ? "Public" : "Private";
  const profile = `${group} / ${organization.label}`;
  const description = type === "tribal" ? "Tribal Sovereignty Plans" : `${organization.label} planning`;
  const reference = `SAMPLE-${now.toISOString().slice(0, 10).replaceAll("-", "")}-${id.slice(0, 8).toUpperCase()}`;
  const date = now.toLocaleDateString("en-US", { timeZone: "America/Chicago", dateStyle: "long" });
  const price = priceAreas(selected);
  const recipient = [fields.nation, `${fields.contact.trim()}, ${fields.title.trim()}`, fields.email, fields.phone]
    .filter((value) => value?.trim()).map((value) => value.trim()).join("\n");

  const { doc, newPage, text, heading, feeRow, save, serif, green } = await createDocumentLayout({
    fontBytes,
    banner: "AMERIND NATION LLC  /  SAMPLE DOCUMENT",
    sectionTitle: "PLANNING SAMPLE",
    footer: disclosure,
  });
  doc.setAuthor("Amerind Nation LLC");
  doc.setTitle(`Sample planning proposal and invoice | ${reference}`);
  doc.setLanguage("en-US");
  doc.setCreationDate(now);
  const titleStyle = { size: 28, font: serif, color: green, gap: 12 };

  newPage(`SAMPLE PROPOSAL / ${reference}`);
  text("Planning proposal", titleStyle);
  text(`${description}\n${profile}`, { size: 12 });
  text("This nonbinding sample illustrates the scope and fees for the areas selected. Downloading or signing it orders no work, reserves no schedule, and creates no payment obligation.");
  heading("Prepared for");
  text(recipient);
  text(`Generated ${date}  |  ${signed ? "Sample signature included" : "Unsigned review copy"}`);
  heading("Selected areas");
  scopes.forEach((area, index) => feeRow(`${index + 1}. ${area.name}`, money(areaFee(index))));
  feeRow("Total sample planning fees", money(price.total), { strong: true });
  text(disclosure, { size: 9 });

  newPage(`SELECTED SCOPES / ${reference}`);
  text("What the plans cover", titleStyle);
  text(profile, { size: 12 });
  for (const area of scopes) {
    heading(area.name);
    text(area.summary);
    for (const item of area.maps) text(`• ${item}`, { gap: 3 });
    text(area.deliverable, { gap: 16 });
  }
  if (fields.notes?.trim()) {
    heading("Notes from the representative");
    text(fields.notes.trim());
  }

  newPage(`SAMPLE SIGNATURE / ${reference}`);
  text(signed ? "Sample electronic signature" : "Unsigned review copy", titleStyle);
  text(profile);
  if (signed) {
    text(demoSignatureConsent, { size: 11 });
    text(fields.signature.trim(), { font: serif, size: 24, color: green });
    text(`Organization: ${fields.nation.trim()}\nRole: ${fields.title.trim()}\nRecorded at: ${now.toISOString()}\nMethod: typed name and explicit consent in the proposal builder.`);
  } else {
    text("Use this unsigned sample to review the proposed planning areas and illustrate the fee schedule with your team.");
  }
  text("This document was generated on the representative’s device. An engagement requires a separate written agreement with Amerind.");

  newPage(`SAMPLE INVOICE / ${reference}-01`);
  text("Sample invoice", titleStyle);
  text(`Reference: ${reference}-01\nGenerated: ${date}\nOrganization type: ${profile}`);
  heading("Prepared for");
  text(recipient);
  heading("Illustrative signing installment");
  scopes.forEach((area, index) => feeRow(`${area.name} (50%)`, money(areaFee(index) / 2)));
  feeRow("Sample installment at signing", money(price.signing));
  feeRow("Sample installment on delivery", money(price.delivery));
  feeRow("Total sample planning fees", money(price.total));
  feeRow("Amount payable on this sample", money(0), { strong: true });
  text(disclosure, { size: 9 });

  const bytes = await save(reference);
  const mode = signed ? "sample-signature" : "unsigned";
  return { bytes, reference, filename: `${reference}-${type}-${mode}-proposal-and-invoice.pdf` };
}
