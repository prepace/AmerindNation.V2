"use strict";

const definition = JSON.parse(document.getElementById("definition").textContent);
const { id, filename, title, version, sections, calculations = [] } = definition;
const form = document.getElementById("worksheet");
const notice = document.getElementById("notice");
const picker = document.getElementById("answers-file");
const printView = document.getElementById("print-view");
const maxRows = 500;
const maxAnswerLength = 30000;

function node(tag, value, className) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  if (className) element.className = className;
  return element;
}

function blankRow(fields) {
  return Object.fromEntries(fields.map((field) => [field.id, ""]));
}

function blankAnswers() {
  return Object.fromEntries(sections.map((section) => [
    section.id,
    Array.from({ length: section.repeatable ? section.defaultRows || 1 : 1 }, () => blankRow(section.fields)),
  ]));
}

let answers = blankAnswers();
let unsaved = false;

function say(message) {
  notice.textContent = message;
}

function fieldControl(field, value, domId) {
  let control;
  if (field.type === "select") {
    control = node("select");
    control.append(new Option("Choose an option", ""));
    for (const option of field.options) control.append(new Option(option, option));
  } else if (field.type === "textarea") {
    control = node("textarea");
    control.rows = 3;
    control.maxLength = maxAnswerLength;
  } else {
    control = node("input");
    control.type = ["date", "month"].includes(field.type) ? field.type : "text";
    control.maxLength = maxAnswerLength;
    if (["number", "currency", "percent"].includes(field.type)) control.inputMode = "decimal";
  }
  control.id = domId;
  control.value = value;
  return control;
}

function renderField(section, row, index, field) {
  const domId = [section.id, index, field.id].join("-");
  const block = node("div", undefined, "field");
  const label = node("label", field.unit ? field.label + " (" + field.unit + ")" : field.label);
  label.htmlFor = domId;
  const input = fieldControl(field, row[field.id], domId);
  block.append(label, input);
  if (field.help) {
    const help = node("small", field.help);
    help.id = domId + "-help";
    input.setAttribute("aria-describedby", help.id);
    block.append(help);
  }
  input.addEventListener("input", () => {
    row[field.id] = input.value;
    unsaved = true;
  });
  return block;
}

function action(label, run, className) {
  const button = node("button", label, className);
  button.type = "button";
  button.addEventListener("click", run);
  return button;
}

function renderSection(section) {
  const block = node("section", undefined, "worksheet-section");
  const heading = node("h2", section.title);
  heading.id = section.id + "-title";
  block.setAttribute("aria-labelledby", heading.id);
  block.append(heading);
  if (section.description) block.append(node("p", section.description, "hint"));

  const rows = node("div", undefined, "rows");
  const values = answers[section.id];
  const add = action("Add row", () => {
    if (values.length >= maxRows) return say("This section has reached its row limit. Save a copy and start a separate worksheet for additional rows.");
    values.push(blankRow(section.fields));
    unsaved = true;
    const added = createRow(values.at(-1), values.length - 1);
    rows.append(added);
    const summary = added.querySelector("summary");
    added.open = true;
    summary?.focus();
    say("Row " + values.length + " added.");
  });
  add.setAttribute("aria-label", "Add row to " + section.title);

  function createRow(row, index) {
    const grid = node("div", undefined, "fields");
    for (const field of section.fields) grid.append(renderField(section, row, index, field));
    if (!section.repeatable) return grid;
    const details = node("details", undefined, "row");
    details.open = index === 0;
    const summary = node("summary", "Row " + (index + 1));
    const remove = action("Remove row " + (index + 1), () => {
      if (values.length === 1) return say("Keep one row in this section. Leave it blank if it doesn't apply.");
      if (Object.values(row).some(Boolean) && !window.confirm("Remove this row and the answers entered in it?")) return;
      values.splice(index, 1);
      unsaved = true;
      rows.replaceChildren(...values.map(createRow));
      const neighbor = rows.children[Math.min(index, values.length - 1)];
      if (neighbor) neighbor.querySelector("summary")?.focus();
      say("Row removed from " + section.title + ".");
    }, "small secondary");
    details.append(summary, grid, remove);
    return details;
  }

  rows.append(...values.map(createRow));
  block.append(rows);
  if (section.repeatable) block.append(add);
  return block;
}

function render() {
  form.replaceChildren(...sections.map(renderSection));
}

function fileDownload(content, name, mime) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = node("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function validCalendarValue(type, value) {
  if (!value) return true;
  if (type === "month") return /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(value);
  if (type !== "date") return true;
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function importAnswers(file) {
  if (!file) return;
  if (file.size > 5000000) return say("This answer file is too large. Choose a saved answer file under 5 MB.");
  return file.text().then((text) => {
    const parsed = JSON.parse(text);
    if (parsed?.template !== id || parsed.version !== version) {
      throw new Error("Choose answers saved from this template and version.");
    }
    if (!parsed.answers || typeof parsed.answers !== "object" || Array.isArray(parsed.answers)) {
      throw new Error("This file does not contain answers in the expected format.");
    }
    const result = {};
    for (const section of sections) {
      const rows = parsed.answers[section.id];
      const allowedRows = section.repeatable ? maxRows : 1;
      if (!Array.isArray(rows) || rows.length < 1 || rows.length > allowedRows) {
        throw new Error("The saved answers contain an invalid section.");
      }
      result[section.id] = rows.map((row) => {
        if (!row || typeof row !== "object" || Array.isArray(row)) {
          throw new Error("The saved answers contain an invalid row.");
        }
        return Object.fromEntries(section.fields.map((field) => {
          const value = Object.hasOwn(row, field.id) ? row[field.id] : "";
          if (typeof value !== "string" || value.length > maxAnswerLength ||
              (field.options && value && !field.options.includes(value)) || !validCalendarValue(field.type, value)) {
            throw new Error("The saved answers contain an invalid value.");
          }
          return [field.id, value];
        }));
      });
    }
    if (unsaved && !window.confirm("Replace the answers currently on this page with this saved file?")) return;
    answers = result;
    unsaved = false;
    render();
    say("Saved answers loaded.");
  }).catch((error) => {
    say(error instanceof SyntaxError ? "This file is not valid JSON. Choose an answer file saved from this form." : error.message);
  });
}

function populatedRows(section) {
  return answers[section.id]
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => Object.values(row).some((value) => value.trim()));
}

function escapeMarkdown(value) {
  return value.replace(/[<>&]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[char])
    .replace(/[\\`*_{}\[\]()#+.!|~]/g, "\\$&");
}

function completedMarkdown() {
  const lines = ["# " + title, "", "Template version " + version, ""];
  for (const section of sections) {
    const rows = populatedRows(section);
    if (!rows.length) continue;
    lines.push("## " + section.title, "");
    rows.forEach(({ row, index }) => {
      if (section.repeatable) lines.push("### Row " + (index + 1), "");
      for (const field of section.fields) {
        if (!row[field.id].trim()) continue;
        lines.push("**" + escapeMarkdown(field.label) + "**", "", escapeMarkdown(row[field.id]), "");
      }
    });
  }
  if (calculations.length) {
    lines.push("## Calculation definitions", "",
      ...calculations.map((item) => "- " + item.label + ". " + item.definition), "");
  }
  lines.push("Prepared as a planning worksheet for review.");
  return lines.join("\n") + "\n";
}

function renderPrint() {
  const heading = node("h1", title);
  printView.replaceChildren(heading, node("p", "Amerind Nation LLC • Version " + version));
  if (sections.every((section) => !populatedRows(section).length)) {
    printView.append(node("p", "This worksheet contains no answers. Use the print-ready PDF for a blank worksheet."));
  }
  for (const section of sections) {
    const rows = populatedRows(section);
    if (!rows.length) continue;
    const block = node("section");
    block.append(node("h2", section.title));
    rows.forEach(({ row, index }) => {
      if (section.repeatable) block.append(node("h3", "Row " + (index + 1)));
      const fields = node("dl");
      for (const field of section.fields) {
        if (!row[field.id].trim()) continue;
        fields.append(node("dt", field.label), node("dd", row[field.id]));
      }
      block.append(fields);
    });
    printView.append(block);
  }
  if (calculations.length) {
    printView.append(node("h2", "Calculation definitions"));
    for (const item of calculations) printView.append(node("p", item.label + ". " + item.definition));
  }
}

document.getElementById("save-answers").addEventListener("click", () => {
  const saved = JSON.stringify({ template: id, version, answers }, null, 2) + "\n";
  if (new Blob([saved]).size > 5000000) {
    return say("This worksheet exceeds the saved-answer size limit. Remove oversized entries or export your answers as Markdown.");
  }
  fileDownload(saved, filename + "-answers.json", "application/json");
  say("Answer file download requested. Keep the file in a private location.");
});
document.getElementById("load-answers").addEventListener("click", () => picker.click());
picker.addEventListener("change", () => {
  const file = picker.files[0];
  picker.value = "";
  importAnswers(file);
});
document.getElementById("export-md").addEventListener("click", () => {
  fileDownload(completedMarkdown(), filename + "-completed.md", "text/markdown;charset=utf-8");
  say("Markdown download requested.");
});
document.getElementById("print-answers").addEventListener("click", () => {
  renderPrint();
  window.print();
});
document.getElementById("reset-answers").addEventListener("click", () => {
  if (!window.confirm("Clear the answers on this page? Previously saved files will remain on your device.")) return;
  answers = blankAnswers();
  render();
  unsaved = false;
  say("Worksheet reset.");
});
window.addEventListener("beforeprint", renderPrint);
window.addEventListener("beforeunload", (event) => {
  if (unsaved) {
    event.preventDefault();
    event.returnValue = true;
  }
});

render();
