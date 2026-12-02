(() => {
  "use strict";

  const definition = JSON.parse(document.getElementById("worksheet-definition").content.textContent);
  const sections = definition.sections.map((section) => ({
    ...section,
    element: document.querySelector(`[data-section="${section.id}"]`),
  }));
  const fileInput = document.querySelector("[data-file]");
  const status = document.querySelector("[data-status]");
  const maxRows = 500;
  const maxFileSize = 5000000;
  let dirty = false;
  let loadRequest = 0;
  let embeddedDownloadHref;

  function say(message) {
    status.textContent = message;
  }

  function notifyParent(message) {
    if (window.parent !== window) window.parent.postMessage(message, window.location.origin);
  }

  function setDirty(value) {
    dirty = value;
    notifyParent({ type: "funding-worksheet-dirty", dirty });
  }

  function tableBodies(section) {
    return section.repeatable ? section.element.querySelectorAll("tbody") : [];
  }

  function rowCount(section) {
    return section.repeatable ? tableBodies(section)[0].rows.length : 1;
  }

  function blankRow(section) {
    return Object.fromEntries(section.fields.map(({ id }) => [id, ""]));
  }

  function rowIndex(control) {
    return Number(control.closest("[data-row]")?.dataset.row ?? 0);
  }

  function updatePrintValue(control) {
    control.parentElement.querySelector("[data-print-value]").textContent = control.value;
  }

  function syncPrintValues() {
    for (const row of document.querySelectorAll("tbody tr")) {
      const cells = [...row.querySelectorAll("[data-field]")];
      row.classList.toggle("long-answer", cells.some(({ value }) => (
        value.length > 600 || value.split("\n").length > 12
      )));
      cells.forEach(updatePrintValue);
    }
  }

  function readSection(section) {
    const rows = Array.from({ length: rowCount(section) }, () => blankRow(section));
    for (const control of section.element.querySelectorAll("[data-field]")) {
      rows[rowIndex(control)][control.dataset.field] = control.value;
    }
    return rows;
  }

  function resizeSection(section, count) {
    for (const body of tableBodies(section)) {
      while (body.rows.length < count) {
        const index = body.rows.length;
        const row = body.rows[0].cloneNode(true);
        row.dataset.row = index;
        row.cells[0].textContent = index + 1;
        for (const field of row.querySelectorAll("[data-field]")) {
          field.value = "";
          field.setAttribute("aria-label", `${field.dataset.label}, row ${index + 1}`);
          updatePrintValue(field);
        }
        body.append(row);
      }
      while (body.rows.length > count) body.deleteRow(-1);
    }
  }

  function validDate(type, value) {
    if (!value) return true;
    if (type === "month") return /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(value);
    if (type !== "date") return true;
    if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function validateRows(section, rows) {
    if (!Array.isArray(rows) || rows.length < 1 || rows.length > (section.repeatable ? maxRows : 1)) {
      throw new Error("The answers file contains an invalid section.");
    }
    return rows.map((row) => {
      if (!isRecord(row)) throw new Error("The answers file contains an invalid row.");
      return Object.fromEntries(section.fields.map((field) => {
        const value = Object.hasOwn(row, field.id) ? row[field.id] : "";
        if (
          typeof value !== "string" ||
          value.length > 30000 ||
          (field.options && value && !field.options.includes(value)) ||
          !validDate(field.type, value)
        ) {
          throw new Error("An answer is invalid. Dates use YYYY-MM-DD and months use YYYY-MM.");
        }
        return [field.id, value];
      }));
    });
  }

  function saveAnswers() {
    let answers;
    try {
      answers = Object.fromEntries(sections.map((section) => [
        section.id, validateRows(section, readSection(section)),
      ]));
    } catch (error) {
      say(error.message);
      return;
    }
    const contents = JSON.stringify({ template: definition.template, version: definition.version, answers }, null, 2) + "\n";
    const file = new Blob([contents], { type: "application/json" });
    if (file.size > maxFileSize) {
      say("This answers file exceeds 5 MB. Shorten long answers or save a PDF.");
      return;
    }
    const url = URL.createObjectURL(file);
    const filename = definition.filename + "-answers.json";
    if (window.parent !== window) {
      if (embeddedDownloadHref) URL.revokeObjectURL(embeddedDownloadHref);
      embeddedDownloadHref = url;
      notifyParent({ type: "funding-worksheet-download", href: url, filename });
      say("Answers file ready. Use the download link above if the download does not start.");
      return;
    }

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    say("Answers download requested. Store the file somewhere private.");
  }

  async function loadAnswers(file) {
    if (!file) return;
    const request = ++loadRequest;
    try {
      if (file.size > maxFileSize) throw new Error("Choose an answers file smaller than 5 MB.");
      const saved = JSON.parse(await file.text());
      if (request !== loadRequest) return;
      if (saved?.template !== definition.template || saved.version !== definition.version) {
        throw new Error("Choose an answers file for this template version.");
      }
      if (!isRecord(saved.answers)) throw new Error("The file does not contain worksheet answers.");
      const checked = sections.map((section) => validateRows(section, saved.answers[section.id]));
      if (dirty && !window.confirm("Replace the current answers with this file?")) return;
      sections.forEach((section, index) => {
        const rows = checked[index];
        resizeSection(section, rows.length);
        for (const control of section.element.querySelectorAll("[data-field]")) {
          control.value = rows[rowIndex(control)][control.dataset.field];
        }
      });
      syncPrintValues();
      setDirty(false);
      say("Saved answers loaded.");
    } catch (error) {
      if (request === loadRequest) {
        say(error instanceof SyntaxError ? "Choose a valid worksheet answers JSON file." : error.message);
      }
    }
  }

  document.addEventListener("input", ({ target }) => {
    if (!target.matches("[data-field]")) return;
    updatePrintValue(target);
    const row = target.closest("[data-row]");
    if (row) {
      const section = target.closest("[data-section]");
      for (const control of section.querySelectorAll(
        `[data-row="${row.dataset.row}"] [data-field="${target.dataset.field}"]`,
      )) {
        if (control === target) continue;
        control.value = target.value;
        updatePrintValue(control);
      }
    }
    if (!dirty) setDirty(true);
  });

  document.querySelector("[data-save]").addEventListener("click", saveAnswers);
  document.querySelector("[data-load]").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    fileInput.value = "";
    loadAnswers(file);
  });
  document.querySelector("[data-print]").addEventListener("click", () => {
    syncPrintValues();
    window.print();
  });
  window.addEventListener("beforeprint", syncPrintValues);

  for (const section of sections.filter(({ repeatable }) => repeatable)) {
    section.element.querySelector("[data-add-row]").addEventListener("click", () => {
      const count = rowCount(section);
      if (count >= maxRows) {
        say("This section has reached its row limit.");
        return;
      }
      resizeSection(section, count + 1);
      setDirty(true);
      section.element.querySelector(`[data-row="${count}"] [data-field]`).focus();
      say(`Row ${count + 1} added.`);
    });

    section.element.querySelector("[data-remove-row]").addEventListener("click", () => {
      const rows = readSection(section);
      if (rows.length < 2) return say("Keep at least one row.");
      if (Object.values(rows.at(-1)).some(Boolean) && !window.confirm("Remove the last row and its answers?")) return;
      resizeSection(section, rows.length - 1);
      setDirty(true);
      say("Last row removed.");
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.defaultPrevented) notifyParent({ type: "funding-worksheet-close" });
  });

  if (window.parent === window) {
    window.addEventListener("beforeunload", (event) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = true;
    });
  }
})();
