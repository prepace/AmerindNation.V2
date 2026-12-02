import { createDocumentLayout } from "./pdf-layout.js";
import { areas } from "./areas.js";
import { areaFee, money, priceAreas, pricingDisclosure } from "./pricing.js";
import { proposalTerms, signatureConsent } from "./terms.js";

// Loaded only when a visitor asks to generate a document. No proposal data leaves the browser.
export async function generateProposal({ fields, selected, signed, now = new Date(), id = crypto.randomUUID(), fontBytes }) {
  const valid = new Set(areas.map((area) => area.slug));
  if (!selected.length || selected.some((slug) => !valid.has(slug)) || new Set(selected).size !== selected.length) throw new Error("Choose valid proposal areas.");
  if (!fields.nation?.trim() || !fields.contact?.trim() || !fields.title?.trim() || !fields.email?.trim()) throw new Error("Complete the required contact details.");
  if (signed && (!fields.signature?.trim() || fields.consent !== "on")) throw new Error("Enter your signature and confirm your consent to sign.");
  const { doc, newPage, text, heading, feeRow, space, save, serif, green, gray } = await createDocumentLayout({
    fontBytes,
    banner: "AMERIND NATION LLC",
    sectionTitle: "TRIBAL SOVEREIGNTY PLANS",
    footer: "No grant award or savings is promised. All terms are confirmed in writing.",
  });
  const reference = `AN-${now.toISOString().slice(0, 10).replaceAll("-", "")}-${id.slice(0, 8).toUpperCase()}`;
  const price = priceAreas(selected);
  const date = now.toLocaleDateString("en-US", { timeZone: "America/Chicago", year: "numeric", month: "long", day: "numeric" });
  doc.setTitle(`Tribal Sovereignty Plans - ${reference}`);
  doc.setAuthor("Amerind Nation LLC"); doc.setLanguage("en-US"); doc.setCreationDate(now);
  newPage("PROPOSAL / " + reference);
  text("Tribal Sovereignty Plans", { size: 30, font: serif, color: green, gap: 12 });
  text("Listen. Map. Plan. A written plan for each area your Nation chooses.", { size: 12, gap: 20 });
  heading("Prepared for");
  text(`${fields.nation.trim()}\n${fields.contact.trim()}, ${fields.title.trim()}\n${fields.email.trim()}${fields.phone?.trim() ? `\n${fields.phone.trim()}` : ""}`, { gap: 12 });
  text(`Generated ${date} | ${signed ? "Electronically signed by the representative" : "Unsigned copy for review"}`, { size: 9, color: gray, gap: 18 });
  heading(`${price.count} chosen ${price.count === 1 ? "area" : "areas"}`);
  selected.forEach((slug, index) => feeRow(`${index + 1}. ${areas.find((area) => area.slug === slug).name}`, money(areaFee(index))));
  feeRow("Total planning fees", money(price.total), { strong: true });
  feeRow("At signing", money(price.signing)); feeRow("On delivery", money(price.delivery));
  text(pricingDisclosure, { size: 9, color: gray });
  text("Download includes the selected scopes, proposal terms, signature record, and invoice. Send it to Amerind for written confirmation.", { size: 9, color: gray });

  for (const slug of selected) {
    const area = areas.find((item) => item.slug === slug);
    newPage("SELECTED SCOPE / " + reference);
    text(`Tribal ${area.name} Sovereignty Plan`, { size: 25, font: serif, color: green, gap: 12 });
    text(`This plan ${area.purpose}`);
    heading("What we map");
    area.maps.forEach((item) => text(`- ${item}`, { size: 10, gap: 3 }));
    if (area.extra) text(area.extra, { size: 10 });
    space(8); heading("Capital and technical support");
    text(`Capital: ${area.capital}`); text(`Technical: ${area.technical}`);
    if (area.note) text(area.note, { color: gray, size: 9 });
    heading("The application"); text(`One prepared application for ${area.application.replace(/^one /, "a ")}`);
  }

  newPage("PROPOSAL TERMS / " + reference);
  text("The work and the agreement", { size: 28, font: serif, color: green, gap: 16 });
  for (const [title, body] of proposalTerms) { heading(title); text(body, { size: 10, gap: 12 }); }
  if (fields.notes?.trim()) { heading("Notes from the representative"); text(fields.notes.trim()); }

  newPage("SIGNATURE RECORD / " + reference);
  text(signed ? "Electronic signature" : "Signature pending", { size: 28, font: serif, color: green, gap: 16 });
  text(signatureConsent, { size: 11, gap: 18 });
  if (signed) {
    text(fields.signature.trim(), { font: serif, size: 26, color: green, gap: 14 });
    text(`Signed by: ${fields.signature.trim()}\nRepresenting: ${fields.nation.trim()}\nContact: ${fields.contact.trim()}, ${fields.title.trim()}\nEmail: ${fields.email.trim()}\nSigned at: ${now.toISOString()}\nMethod: typed name with explicit electronic-signature consent.`);
  } else text("This copy is unsigned. Return to the proposal builder to add a typed electronic signature, or arrange signing with Amerind.");
  text("This records the representative's stated consent. Identity and signing authority have not been independently verified. It is not a certificate-based digital signature.", { size: 9, color: gray, gap: 20 });
  heading("Amerind written confirmation");
  text("Pending. The schedule, sign-by date, payment instructions, and final terms are confirmed separately in writing. This download does not reserve a schedule or notify Amerind.");
  heading("Send your document");
  text("Fees and funding: Jennifer Schlosberg, Founder and CEO\njenni@amerindnation.com\n\nThe work: Pace Ellsworth, Chief Information Officer\npace@amerindnation.com");

  newPage("INVOICE / " + reference + "-01");
  text("Planning invoice", { size: 30, font: serif, color: green, gap: 14 });
  text(`Invoice number: ${reference}-01\nProposal reference: ${reference}\nGenerated: ${date}\nStatus: ${signed ? "Representative signed; awaiting Amerind confirmation" : "Unsigned; awaiting Amerind confirmation"}`, { size: 10, gap: 18 });
  heading("Bill to"); text(`${fields.nation.trim()}\n${fields.contact.trim()}, ${fields.title.trim()}\n${fields.email.trim()}`, { gap: 16 });
  heading("Signing installment");
  selected.forEach((slug, index) => feeRow(`${areas.find((area) => area.slug === slug).name} - 50% at signing`, money(areaFee(index) / 2)));
  feeRow("Amount due at signing", money(price.signing), { strong: true });
  feeRow("Remaining balance on delivery", money(price.delivery));
  feeRow("Total planning fees", money(price.total));
  text("Payment instructions and any applicable tax treatment are confirmed by Amerind in writing. No payment is collected by this website. This generated invoice is subject to Amerind's written confirmation.", { size: 9, color: gray });
  text(pricingDisclosure, { size: 9, color: gray });
  text("Questions: jenni@amerindnation.com | pace@amerindnation.com", { size: 9, color: gray });

  return { bytes: await save(reference), reference, filename: `${reference}-${signed ? "signed" : "review"}-proposal-and-invoice.pdf` };
}
