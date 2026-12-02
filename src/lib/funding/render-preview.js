const escapedCharacters = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => escapedCharacters[character]);
}

function paragraph(value) {
  return `<p>${escapeHtml(value)}</p>`;
}

function labeledParagraph(label, value) {
  return `<p><strong>${escapeHtml(label)}.</strong> ${escapeHtml(value)}</p>`;
}

function fieldNote({ help, options }) {
  return [help, options?.length ? `Choices: ${options.join(", ")}.` : ""].filter(Boolean).join(" ");
}

function tableHeader(columns) {
  return `<thead><tr>${columns.map((label) => `<th scope="col">${escapeHtml(label)}</th>`).join("")}</tr></thead>`;
}

function answerControl(field, row) {
  const label = field.unit ? `${field.label} (${field.unit})` : field.label;
  const base = escapeHtml(label);
  const accessible = row === undefined ? base : `${base}, row ${row + 1}`;
  const attributes = `data-field="${escapeHtml(field.id)}" data-label="${base}" aria-label="${accessible}" autocomplete="off"`;
  let control;
  if (field.type === "select") {
    const options = field.options.map((option) => `<option>${escapeHtml(option)}</option>`).join("");
    control = `<select ${attributes}><option value="">Choose</option>${options}</select>`;
  } else if (field.type === "textarea") {
    control = `<textarea ${attributes} rows="3" maxlength="30000"></textarea>`;
  } else {
    const calendar = field.type === "date" || field.type === "month";
    const decimal = ["number", "currency", "percent"].includes(field.type);
    control = `<input ${attributes} type="${calendar ? field.type : "text"}" maxlength="30000"${decimal ? ' inputmode="decimal"' : ""}>`;
  }
  return `${control}<span class="print-value" data-print-value></span>`;
}

function fieldTable({ title, fields }) {
  const rows = fields.map((field) => {
    const note = fieldNote(field);
    return `<tr${field.type === "textarea" ? ' class="narrative"' : ""}>
      <th scope="row">${escapeHtml(field.label)}${note ? `<br>${escapeHtml(note)}` : ""}</th>
      <td>${answerControl(field)}</td>
    </tr>`;
  }).join("");
  return `<table class="fields" aria-label="${escapeHtml(title)} fields">
    ${tableHeader(["Field", "Response"])}
    <tbody>${rows}</tbody>
  </table>`;
}

function repeatGroups(fields) {
  const month = ["pl_month", "cash_month"].includes(fields[0].id) ? fields[0] : null;
  const inputs = month ? fields.slice(1) : fields;
  const spread = Math.ceil(inputs.length / Math.ceil(inputs.length / 4));
  const groups = [];
  for (let offset = 0; offset < inputs.length; offset += spread) {
    const group = inputs.slice(offset, offset + spread);
    groups.push(month ? [month, ...group] : group);
  }
  return groups;
}

function repeatTables({ title, fields, defaultRows = 2 }) {
  const instructions = fields
    .map((field) => [field.label, fieldNote(field)])
    .filter(([, note]) => note)
    .map(([label, note]) => labeledParagraph(label, note))
    .join("");
  const groups = repeatGroups(fields);
  const tables = groups.map((group, index) => {
    const label = groups.length > 1 ? `${title}, grid ${index + 1} of ${groups.length}` : title;
    const rows = Array.from({ length: Math.max(1, defaultRows) }, (_, row) => {
      return `<tr data-row="${row}"><th scope="row">${row + 1}</th>${group.map((field) => `<td>${answerControl(field, row)}</td>`).join("")}</tr>`;
    }).join("");
    return `<div class="repeat-scroll" role="region" tabindex="0" aria-label="${escapeHtml(label)}"><table class="repeated" aria-label="${escapeHtml(label)}">
      ${tableHeader(["Row", ...group.map((field) => field.label)])}
      <tbody>${rows}</tbody>
    </table></div>`;
  }).join("");
  return `${instructions}<p class="repeat-hint">Scroll across to see every column.</p>${tables}<div class="row-actions">
      <button type="button" data-add-row aria-label="Add row to ${escapeHtml(title)}">Add row</button>
      <button type="button" data-remove-row aria-label="Remove last row from ${escapeHtml(title)}">Remove last row</button>
    </div>`;
}

const styles = `
  @font-face { font-family: "Public Sans"; src: url("/fonts/public-sans-400.ttf") format("truetype"); font-weight: 400; font-display: swap; }
  @font-face { font-family: "Public Sans"; src: url("/fonts/public-sans-600.ttf") format("truetype"); font-weight: 600; font-display: swap; }
  @font-face { font-family: "Source Serif"; src: url("/fonts/source-serif-4-400.ttf") format("truetype"); font-weight: 400; font-display: swap; }
  :root { color: #232d27; background: #f2f5f1; color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 15px/1.55 "Public Sans", system-ui, sans-serif; }
  main { max-width: 8.5in; min-height: 100vh; margin: 0 auto; padding: .55in .7in .65in; background: white; }
  h1, h2 { color: #21463a; line-height: 1.2; font-family: "Source Serif", Georgia, serif; font-weight: 400; }
  h1 { margin: 0 0 .45rem; font-size: clamp(1.85rem, 4.8vw, 2.3rem); }
  h2 { margin: 1.3rem 0 .45rem; font-size: clamp(1.25rem, 3.3vw, 1.5rem); }
  p { margin: 0 0 .55rem; }
  strong { font-weight: 600; }
  .metadata { margin-bottom: 1.2rem; color: #526258; font-size: .82rem; font-weight: 600; }
  table { width: 100%; margin: .55rem 0 .85rem; table-layout: fixed; border-collapse: collapse; font-size: .86rem; line-height: 1.35; }
  th, td { padding: .4rem .55rem; border: 1px solid #aebab0; text-align: left; vertical-align: middle; overflow-wrap: anywhere; }
  thead th { color: #21463a; background: #edf2ed; font-weight: 600; }
  tbody th { font-weight: 400; }
  .fields thead th:first-child { width: 37%; }
  .fields tbody tr { height: 42px; }
  .fields tbody .narrative { height: 75px; }
  .repeated thead th:first-child { width: 11%; }
  .repeated tbody tr { height: 34px; }
  .repeat-scroll { overflow-x: auto; }
  .repeat-hint { display: none; color: #526258; font-size: .85rem; }
  .repeated { min-width: 30rem; }
  [data-field] { width: 100%; min-width: 0; padding: .35rem; border: 1px solid #889b8e; border-radius: .2rem; color: #232d27; background: #fcfdfb; font: inherit; font-size: max(1rem, 16px); }
  textarea[data-field] { display: block; resize: vertical; }
  .repeated textarea { min-height: 3.25rem; }
  :focus-visible { outline: 2px solid #21463a; outline-offset: 2px; }
  .worksheet-actions, .row-actions { display: flex; flex-wrap: wrap; gap: .5rem; margin: .7rem 0; }
  .worksheet-tools { position: sticky; top: 0; padding: .65rem 0 .35rem; margin-bottom: 1.1rem; border-bottom: 1px solid #aebab0; background: #fff; z-index: 1; }
  .worksheet-actions { margin: 0 0 .45rem; }
  button { border: 1px solid #21463a; border-radius: .25rem; padding: .43rem .75rem; color: #21463a; background: #fff; font: inherit; font-weight: 600; cursor: pointer; }
  button:hover { background: #edf2ed; }
  button.primary { color: #fff; background: #21463a; }
  button.primary:hover { background: #173429; }
  .worksheet-status { margin: 0; color: #526258; font-size: .82rem; }
  .print-value { display: none; }
  footer { margin-top: 1.6rem; padding-top: .55rem; border-top: 1px solid #aebab0; color: #526258; font-size: .8rem; }
  @media (max-width: 680px) {
    main { padding: 1.45rem clamp(.85rem, 4vw, 1.5rem) 2rem; }
  }
  @media screen and (max-width: 540px) {
    .repeat-hint { display: block; }
  }
  @media (max-width: 460px) {
    body { font-size: 14px; }
    table { font-size: .73rem; }
    th, td { padding: .32rem .32rem; }
    .fields thead th:first-child { width: 49%; }
    .repeated thead th:first-child { width: 13%; }
  }
  @page { size: letter; margin: .62in .7in; }
  @media print {
    :root { background: white; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    body { font-size: 10pt; }
    .worksheet-tools, .privacy-note, .repeat-hint, .row-actions, [data-field] { display: none; }
    .print-value { display: block; white-space: pre-wrap; overflow-wrap: anywhere; }
    .repeat-scroll { overflow: visible; }
    .repeated { min-width: 0; }
    main { max-width: none; min-height: 0; padding: 0; }
    h1 { font-size: 25pt; }
    h2 { font-size: 15.5pt; break-after: avoid; }
    table { font-size: 9pt; }
    tr { break-inside: avoid; }
    tr.long-answer { break-inside: auto; }
    thead { display: table-header-group; }
  }
`;

export function renderPreview(template, { version, revised }) {
  const title = escapeHtml(template.title);
  const metadata = escapeHtml(`Amerind Nation | Version ${version} | Revised ${revised}`);
  const calculations = template.calculations ?? [];
  const sections = template.sections.map((section) => `<section data-section="${escapeHtml(section.id)}">
    <h2>${escapeHtml(section.title)}</h2>
    ${section.description ? paragraph(section.description) : ""}
    ${section.repeatable ? repeatTables(section) : fieldTable(section)}
  </section>`).join("");
  const definition = escapeHtml(JSON.stringify({
    template: template.id,
    version,
    filename: template.filename,
    sections: template.sections.map(({ id, repeatable, fields }) => ({
      id,
      repeatable,
      fields: fields.map(({ id, type, options }) => ({ id, type, options })),
    })),
  }));
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | Amerind Nation</title>
  <style>${styles}</style>
  <script src="/funding-worksheet/answers.js" defer></script>
</head>
<body>
  <main>
    <header>
      <h1>${title}</h1>
      <p class="metadata">${metadata}</p>
      ${paragraph(template.description)}
      <p class="privacy-note">Your answers stay in this window. Save an answers file to continue later, or print the completed worksheet and choose Save as PDF.</p>
      <noscript><p>Enable JavaScript to save, load, and print answers.</p></noscript>
    </header>
    <div class="worksheet-tools">
      <div class="worksheet-actions" aria-label="Worksheet actions">
        <button type="button" class="primary" data-print>Print / Save as PDF</button>
        <button type="button" data-save>Save answers</button>
        <button type="button" data-load>Load answers</button>
        <input type="file" accept=".json,application/json" data-file hidden>
      </div>
      <p class="worksheet-status" data-status role="status"></p>
    </div>
    <div>
      ${template.instructions.map(paragraph).join("")}
      ${calculations.length ? paragraph("Calculate totals by hand in this copy. Use the Excel version for automatic calculations.") : ""}
    </div>
    ${sections}
    ${calculations.length ? `<section>
      <h2>Calculation reference</h2>
      ${calculations.map(({ label, definition }) => labeledParagraph(label, definition)).join("")}
    </section>` : ""}
    <footer>Amerind Nation | ${title}</footer>
  </main>
  <template id="worksheet-definition">${definition}</template>
</body>
</html>`;
}
